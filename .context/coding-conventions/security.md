# Security

> This is the concrete map of THIS project's real trust boundaries - not a generic checklist. Grounded in `backend/config/packages/security.yaml`, `backend/src/Security/ClerkAuthenticator.php`, `backend/src/Controller/Webhook/`, `frontend/src/proxy.ts`, `backend/config/packages/nelmio_cors.yaml`, and the `.env.example` files, as of the last review. If any of these files change shape, update this doc in the same PR.

---

## Trust boundaries

| Entry point | Guard |
| --- | --- |
| `POST /api/webhook/clerk` | Svix HMAC-SHA256 signature (`hash_equals`), `security: false` + `PUBLIC_ACCESS` on the `webhook` firewall |
| `POST /api/webhook/backup` | `X-Backup-Secret` header (`hash_equals`), same `webhook` firewall |
| `/api/*` (everything else) | `Authorization: Bearer <Clerk JWT>` verified via `ClerkAuthenticator`, `IS_AUTHENTICATED_FULLY` |
| `(dashboard)` route group (frontend) | `clerkMiddleware` + `auth.protect()` in `frontend/src/proxy.ts` |

Both webhook routes match the `^/api/webhook` firewall pattern with `security: false`, so Symfony's own authenticators never run on them - each controller is fully responsible for its own signature/secret check. Never add a new route under `/api/webhook` without a check at the top of the controller: there is no fallback layer behind it.

---

## Auth mechanism - Clerk JWT

- `ClerkAuthenticator` (`backend/src/Security/ClerkAuthenticator.php`) accepts any request with `Authorization: Bearer <token>`, fetches Clerk's JWKS from `CLERK_JWKS_URI` (cached 1h via `CacheInterface`), and verifies the JWT signature with `firebase/php-jwt`.
- **What is verified**: signature (against Clerk's public keys) and expiry (`ExpiredException` handled explicitly).
- **What is NOT verified**: issuer (`iss`) or audience (`aud`) claims are not checked - only `sub` and optionally `email` are read off the decoded payload. If this backend ever serves more than one Clerk application/environment, add an `iss`/`aud` check here.
- **Safe identifier to key on**: `sub` (Clerk user ID), stored as `User::clerkUserId`. Never key on `email` - it is not verified and falls back to a synthesized placeholder (see below).
- **Auto-provisioning**: on first sight of a valid `sub`, `ClerkAuthenticator` silently creates a `User` row (`persist()` + `flush()` inline in the `UserBadge` callback). If the token has no `email` claim, the user is created with `"{clerkUserId}@clerk.local"` - a synthetic, non-deliverable address. Do not assume `User::email` is a real, contactable address without checking for the `@clerk.local` suffix.

---

## Data isolation

There is currently **no per-user ownership** on any resource. `Ingredient` and `DailyEntry` are both gated with `is_granted('ROLE_USER')` only - any authenticated Clerk user can read and write every `Ingredient` and every `DailyEntry` in the database. There is no `user` field on either entity and no query extension scoping results to the current user.

This may be intentional for a single-household tracker, but it is a real, current fact about the codebase, not an oversight to silently "fix" - do not add ownership scoping speculatively (see Absolute Directive - rung 1, YAGNI). If a future feature introduces a genuinely user-owned resource (e.g. per-user settings, private data), follow the target documented in `coding-conventions/symfony.md` under **Data isolation - target rule for new code (not implemented yet)**: create `UserScopedInterface` + `CurrentUserScopeExtension`, implement the interface on the entity, and let a missing user yield an empty result (never an unfiltered query). Neither class exists yet in this codebase - build them the first time they are actually needed, not before.

---

## Webhooks

**`ClerkController`** (`backend/src/Controller/Webhook/ClerkController.php`)
- Verifies `svix-id`, `svix-timestamp`, `svix-signature` headers against an HMAC-SHA256 signature computed from `CLERK_WEBHOOK_SECRET`, compared with `hash_equals`.
- **Gap**: `svix-timestamp` is read and included in the signed payload but its value is never checked against the current time. Svix's own guidance is to reject requests where the timestamp is more than ~5 minutes old/in the future, to bound replay risk. This project does not currently do that - if you touch this controller, add the tolerance check rather than assuming the signature alone prevents replay.

**`BackupController`** (`backend/src/Controller/Webhook/BackupController.php`)
- Verifies `X-Backup-Secret` against `AWS_S3_BACKUP_WEBHOOK_SECRET` with `hash_equals` (constant-time, correct).
- On failure inside `BackupService::run()`, the caught `Throwable`'s `$e->getMessage()` is returned verbatim in the `500` response body. This is deliberate per the feature spec (`.context/feature-specs/2026_05_20_19_51_08-database-backup-webhook.md`) so the operator triggering the cron can see what failed - acceptable **only** because this endpoint is not user-facing and is called by an internal cron, not a browser. Do not copy this pattern into any user-facing controller (see Error Responses below).
- No rate limiting on this endpoint (see Rate Limiting below) - a leaked or guessed secret could be hammered with no throttling.

Any new webhook controller must live under `backend/src/Controller/Webhook/`, match the `^/api/webhook` firewall pattern, and use `hash_equals` (never `===`) for any secret/signature comparison.

---

## Secrets and env vars

- `backend/.env` and `frontend/.env` are **committed** (per `coding-conventions/global.md` - prod defaults, blank secret placeholders). `.env.local` is gitignored in both (`backend/.gitignore` / `frontend/.gitignore`: `.env*` then `!.env` / `!.env.example`).
- Backend secrets that must never leak client-side: `APP_SECRET`, `CLERK_WEBHOOK_SECRET`, `AWS_S3_BACKUP_WEBHOOK_SECRET`, `AWS_S3_BACKUP_ACCESS_KEY_ID`/`SECRET_ACCESS_KEY`, `AWS_SES_ACCESS_KEY_ID`/`SECRET_ACCESS_KEY`, `MAILER_DSN`, `DATABASE_URL`, `POSTGRES_PASSWORD`. None are `NEXT_PUBLIC_`-prefixed, correctly.
- Frontend: only `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and the `NEXT_PUBLIC_CLERK_*` routing URLs are public - all of these are safe-by-design for Clerk (publishable key, not secret). `CLERK_SECRET_KEY` is correctly left un-prefixed (server-only).
- Never hardcode any of the above - always read through `.env` / `.env.example`, per `coding-conventions/global.md`.

---

## CORS

`backend/config/packages/nelmio_cors.yaml` uses `origin_regex: true` with a single regex from `CORS_ALLOW_ORIGIN`. The actual value in `backend/.env` is anchored (`^...$`) and lists only `localhost`/`127.0.0.1` (any port, for local dev) and `https://laoka.madainsight.com` - it is not a wildcard. Keep it anchored and explicit if you ever add another allowed origin (e.g. a staging domain); never widen it to an unanchored or wildcard pattern.

---

## Error responses

Per `coding-conventions/global.md` - Error Handling: all backend errors return `{ "message": "..." }`, never `error`/`detail`, with a correct HTTP status code. `ClerkAuthenticator::onAuthenticationFailure` and both webhook controllers already follow this shape. The one deliberate exception is `BackupController`'s `500` leaking `$e->getMessage()` - see Webhooks above; that is a scoped, spec'd exception for an internal-only endpoint, not a precedent for user-facing controllers.

---

## Rate limiting

`backend/config/packages/framework.yaml` has no `rate_limiter` configuration. Neither the Clerk JWT path, the two webhook endpoints, nor any other route is throttled at the application layer. This is a real gap, not a documented trade-off - if this project ever exposes an endpoint attractive to brute-forcing (webhook secrets, login-adjacent flows), add `framework.rate_limiter` policies before shipping it, rather than relying on the constant-time comparison alone (constant-time prevents timing attacks, not brute force).

---

## Transport / nginx headers

`infra/nginx/laoka.madainsight.com` (frontend) and `infra/nginx/b.laoka.madainsight.com` (backend) both terminate TLS and proxy to a local port, but neither declares any hardening headers or `server_tokens off`. Missing, at server level (not inside a `location` block, since certbot's renewal hook rewrites the file and can drop `location`-scoped additions):
- `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;`
- `add_header X-Content-Type-Options "nosniff" always;`
- `add_header Referrer-Policy "strict-origin-when-cross-origin" always;`
- `server_tokens off;`

These are infra-layer changes (`infra/nginx/`) - out of scope for this `.context/` doc-only pass, but flagged here so a future infra change addresses them deliberately rather than by accident.

---

## Frontend guards

- The single auth guard is `frontend/src/proxy.ts` (`clerkMiddleware` + `createRouteMatcher` + `auth.protect()`), per `architecture.md` - Key Invariants. Never re-implement an auth check in a page, layout, or API route - extend the matcher lists in `proxy.ts` instead.
- No secrets are read from `NEXT_PUBLIC_*` vars (see Secrets and env vars above).

---

## Dependencies

New dependency policy lives in `coding-conventions/global.md` - Library Usage. Security-specific addendum: never hand-roll crypto, signature verification, or password hashing - this project already uses `firebase/php-jwt` for JWT verification and PHP's native `hash_hmac`/`hash_equals` for webhook signatures; follow those, do not add a competing implementation.

---

## Quick Reference

| You're about to... | Instead |
| --- | --- |
| Compare a webhook secret or signature with `===` or `==` | Use `hash_equals()` - constant-time, already the pattern in both webhook controllers |
| Add a new `/api/webhook/*` route | Put it under `backend/src/Controller/Webhook/`, verify the secret/signature yourself - the firewall grants `PUBLIC_ACCESS` to the whole pattern |
| Key a lookup on the Clerk `email` claim | Key on `sub` (`User::clerkUserId`) instead - `email` is unverified and may be a synthesized `@clerk.local` placeholder |
| Add a user-owned resource and assume it's already scoped per-user | It isn't (no ownership model exists yet) - build the query extension per `coding-conventions/symfony.md` before shipping, don't assume `ROLE_USER` is enough |
| Return `$e->getMessage()` from a new user-facing controller | Return a generic `{ "message": "..." }` - `BackupController`'s verbose error is a scoped exception for an internal cron-only endpoint, not a pattern to reuse |
| Widen `CORS_ALLOW_ORIGIN` to a wildcard or unanchored regex | Keep it anchored (`^...$`) and list explicit origins |
| Ship a new brute-forceable endpoint (secret header, login) | Add `framework.rate_limiter` config first - none exists today |
