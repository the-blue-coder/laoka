# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), with one section per day instead of version numbers: every push to `main` ships.

## 2026-12-15

### Changed

- Dockerized frontend (Next.js standalone) - compose files moved to project root, deploy switched from PM2 to Docker with zero-downtime build-first strategy.
- Today card: after saving, Shuffle and Save are replaced by a single Edit button; clicking Edit re-enables shuffling with the current ingredients pre-filled.
- History page: redesigned as a paginated table (Date / Ingredients columns, 50 entries per page); page transitions show a low-opacity overlay instead of a spinner; today's entry is excluded server-side.

### Added

- `.context/adr/` - persistent decision/context memory for agents (Architecture Decision Records + living context notes). `decisions/` is immutable (`proposed` → `accepted` → `superseded`), `context/` is living. No slash command - the read/write protocol in `.context/adr/README.md` runs automatically as part of the mandatory read order. Wired into `ai-workflow-entrypoint.md` (read-before-acting) and `ai-workflow-rules.md` (doc-sync + when to record a decision); `progress-tracker.md`'s "Architecture Decisions" section now points here instead of holding inline prose - its three pre-existing decisions (light-only theme, no Mercure, keep API Platform) were migrated into `.context/adr/decisions/`.

- Database backup webhook: `POST /api/webhook/backup` dumps the PostgreSQL database, uploads to S3, prunes old backups, and emails on failure - callable by an external cron via `X-Backup-Secret` header.

- Ingredients page: "Add ingredient" now opens a textarea modal (5 rows) so multiple ingredients can be added at once - one name per line; duplicate names are silently skipped.

- Ingredients management: users can add, edit, and delete ingredient names from a shared list; alphabetically sorted, with duplicate name protection (case-insensitive) and confirmation modal on delete.
- Today's Laoka and History: users can shuffle random ingredients (1-6 slots, animated) for today's meal, save or update the daily entry, and browse past entries with ingredient chips in the history section. Ingredients used in daily entries are protected from deletion.
- Sidebar navigation updated: "Today's Laoka", "Ingredients", and "Settings" items with translated labels (EN/FR).
- Settings section with language switcher: users can navigate to Settings and switch the app language between English and French; the app transitions to the selected locale immediately.

### Removed

- `/quick-code` command and its `.claude`/`.opencode` wrappers. The middle "quick-code path" it covered is dropped from `ai-workflow-entrypoint.md`: work now goes through the quick path (no command, no automatic review) or the feature path (`/spec` → `/dev` → review) - nothing in between.

### Fixed

- Backup failure alerts now reach the owner's mailbox (`BACKUP_ALERT_TO`) instead of being sent back to the project's own sending address.

## 2026-04-08

### Added

#### Backend
- Symfony 7 + API Platform 3 skeleton with JWT auth (LexikJWT)
- User entity (UUID PK, email, password, googleId, roles, timestamps)
- PasswordResetToken entity (SHA-256 hashed token, expiry, usedAt)
- AuthController: register, Google OAuth, forgot-password, reset-password endpoints
- EmailService: password reset email via AWS SES (HTTP API, us-east-2)
- GoogleAuthService: Google ID token verification against tokeninfo API
- PasswordResetService: token generation, SHA-256 hashing, email dispatch
- MercureService: Mercure JWT generation and event publishing
- Docker setup: dev + prod compose files, multi-stage Dockerfile, nginx, supervisor, entrypoint
- PHPUnit unit tests: PasswordResetServiceTest, GoogleAuthServiceTest

#### Frontend
- Next.js 16 (App Router, src/ layout, TypeScript, Tailwind v4, shadcn/ui)
- Clerk auth: `<SignIn />` / `<SignUp />` hosted UI, webhook sync to Symfony User entity
- Auth pages: login, register (Clerk hosted UI)
- Dashboard layout with sidebar and `useDashboardLayout` (active nav detection)
- `useUIStore` (Zustand): sidebar, theme
- `lib/api.ts`: fetch wrapper with JWT injection and 401 redirect
- `src/middleware.ts`: Clerk auth guard + next-intl i18n routing
- next-intl i18n: `[locale]` App Router segment, `en` + `fr` locales
- `useMercure` hook: SSE subscription with Mercure JWT
- Homepage placeholder: hero, features grid, nav, footer
- Jest test setup + unit tests: useAuthStore, useLoginPage
- System font stack (no external font loading)

#### Infrastructure
- `infra/deploy.sh`: git pull + docker compose up + pnpm build + pm2 reload
- `infra/first-deploy.sh`: bootstrap script for initial server setup
- `infra/nginx/[project].domain.com`: frontend reverse proxy config
- `infra/nginx/b.[project].domain.com`: backend reverse proxy config
- `infra/nginx/setup.sh`: nginx config install + certbot SSL
- `.github/workflows/ci.yml`: PHPUnit + typecheck + Jest on push/PR
- `.github/workflows/deploy.yml`: SSH deploy on push to main
- `.github/dependabot.yml`: monthly updates for npm, composer, actions
- `docs/PRD.md` and `docs/architecture.md`: placeholder templates
