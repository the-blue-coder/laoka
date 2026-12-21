# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- All specs done through 006

## Current Goal

- None. Run `/spec` to start a new feature.

## In Progress
- None.

## Next Up
- None.

## Completed

- Project initialized from boilerplate
- Placeholder context files filled in
- Domains, ports, and infra configured
- Tracking (GA, Clarity) removed
- Mercure removed (not needed)
- [001 - Ingredients Management](.context/feature-specs/2026_05_16_20_42_39-ingredients-management.md) - CRUD list of ingredient names, shared by the couple
- [002 - Today's Laoka and History](.context/feature-specs/2026_05_16_20_42_40-today-laoka-and-history.md) - shuffle-based daily selection with save and history view
- [003 - Settings - Language](.context/feature-specs/2026_05_16_20_42_41-settings-language.md) - cashpoint-style settings layout with language switcher; boilerplate updated
- [004 - Today Edit Mode and History Pagination](.context/feature-specs/2026_05_19_17_30_56-today-edit-mode-and-history-pagination.md) - saved state Edit button on Today card, history redesigned as paginated table with opacity overlay
- [005 - Batch Ingredient Add](.context/feature-specs/2026_05_19_19_28_24-batch-ingredient-add.md) - replace single-add modal with textarea batch input
- [006 - Database Backup Webhook](.context/feature-specs/2026_05_20_19_51_08-database-backup-webhook.md) - pg_dump → S3 webhook, EmailService, move ClerkWebhookController

## Open Questions

- None - resolved: one entry per day, ingredients are a separate shared entity (free text names)

## Architecture Decisions

- Structural decisions (architecture, process, tooling, convention) are recorded
  automatically in `.context/adr/decisions/` - see `.context/adr/README.md`. This
  section only needs a one-line pointer to the relevant decision file, not the full rationale.

## Session Notes

- Run `/spec` before starting any feature implementation
