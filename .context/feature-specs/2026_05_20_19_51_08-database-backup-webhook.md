---
status: done
---

# 006 - Database Backup Webhook

## Goal

Expose a secret-protected webhook endpoint that dumps the PostgreSQL database, uploads the dump to S3, and prunes old backups — callable by an external cron.

## User Stories

- As a system operator, I can trigger a database backup by calling `POST /api/webhook/backup` with the correct secret header, so that backups run automatically via cron.
- As a system operator, I receive an error email if the backup or S3 upload fails, so I can act on it.

## Acceptance Criteria

- [x] `POST /api/webhook/backup` exists and requires no Clerk auth.
- [x] A request missing `X-Backup-Secret` or with a wrong value returns `401 { "message": "Unauthorized." }`.
- [x] A valid request runs `pg_dump` and writes the dump to a temp file named `backup_YYYY-MM-DD_H-i-s.sql`.
- [x] The dump is uploaded to S3 at key `<prefix>/backup_YYYY-MM-DD_H-i-s.sql` (prefix derived from the bucket path if it contains `/`).
- [x] The temp file is deleted after the upload attempt, whether it succeeded or failed.
- [x] Old S3 dumps are pruned, keeping only the `AWS_S3_BACKUP_KEEP_LAST` most recent (sorted by key name).
- [x] If `pg_dump` fails: `EmailService::sendBackupError()` is called and the endpoint returns `500 { "message": "pg_dump failed: ..." }`.
- [x] If the S3 upload fails: `EmailService::sendBackupError()` is called and the endpoint returns `500 { "message": "S3 upload failed: ..." }`.
- [x] On success the endpoint returns `200 { "message": "Backup uploaded", "file": "<s3-key>" }`.
- [x] `ClerkWebhookController` is moved to `src/Controller/Webhook/ClerkController.php` (namespace `App\Controller\Webhook`) with route `/api/clerk/webhook` unchanged.
- [x] `EmailService` is created in `src/Service/EmailService.php` with a `sendBackupError(string $subject, string $detail): void` method that uses Symfony `MailerInterface`.
- [x] `AWS_BACKUP_WEBHOOK_SECRET` is added to `backend/.env` and `backend/.env.example`.
- [x] `aws/aws-sdk-php` is added to `backend/composer.json`.

## Data Model

No new entities or migrations.

## API Contract

| Method | Route | Request body | Success response | Error responses | Auth |
| --- | --- | --- | --- | --- | --- |
| POST | /api/webhook/backup | none | `200 { "message": "Backup uploaded", "file": string }` | `401 { "message" }`, `500 { "message" }` | `X-Backup-Secret` header |

## UI / UX

Backend only. No frontend changes.

## Access & Permissions

Authenticated via `X-Backup-Secret: <secret>` header (constant-time comparison). No Clerk JWT required. The secret is stored in `AWS_BACKUP_WEBHOOK_SECRET` env var.

## Constraints & Edge Cases

- Email failure inside `sendBackupError` must never mask the original error (wrap the send in try/catch and swallow).
- The temp file must be deleted even if the S3 upload throws (use `finally` for `@unlink`).
- Pruning runs only after a successful upload; a failed upload does not trigger pruning.
- Bucket value may include a path prefix (`bucket/path/prefix`) - split on first `/`.

## Out of Scope

- Restore endpoint.
- Frontend UI for triggering backups.
- Backup encryption.
- Notification on success.

## Analog in Codebase

`src/Controller/ClerkWebhookController.php` for the webhook secret-check pattern. `money-management/backend/src/Controller/BackupController.php` for the full backup logic.

## Open Questions

- None.

## Implementation Notes

- `aws/aws-sdk-php` is required for `Aws\S3\S3Client`. Run `composer require aws/aws-sdk-php` inside the backend container.
- **EmailService** uses Symfony `MailerInterface` (already wired via `MAILER_DSN=ses+https://...`), not a direct `SesClient`. Inject `MailerInterface` and `$mailerFrom` (from `MAILER_FROM` env var via `#[Autowire(env: 'MAILER_FROM')]`).
- **BackupController** constructor params injected via `#[Autowire(env: '...')]` (same pattern as `ClerkWebhookController`): `AWS_S3_BACKUP_ACCESS_KEY_ID`, `AWS_S3_BACKUP_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_S3_BACKUP_BUCKET`, `AWS_S3_BACKUP_KEEP_LAST` (cast to int), `DATABASE_URL`, `AWS_BACKUP_WEBHOOK_SECRET`.
- Webhook secret check: `hash_equals($this->webhookSecret, $request->headers->get('X-Backup-Secret', ''))`.
- New files: `src/Controller/Webhook/BackupController.php`, `src/Controller/Webhook/ClerkController.php` (moved), `src/Service/EmailService.php`.
- Deleted file: `src/Controller/ClerkWebhookController.php`.
- All PHP arrays must be multiline per convention. All `if` blocks must use braces.
