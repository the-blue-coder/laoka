---
status: done
---

# 005 - Batch Ingredient Add

## Goal

Replace the single-add modal on the `/ingredients` page with a textarea-based modal that lets the user add multiple ingredients at once (one line per ingredient).

## User Stories

- As a user, I can open a modal with a textarea (5 rows) and type one ingredient name per line, then submit to create all of them at once.
- As a user, I can still add a single ingredient by typing one line in that same textarea.
- As a user, empty or whitespace-only lines are silently skipped on submit.
- As a user, names that already exist (duplicate, 409) are silently skipped - the rest are created.

## Acceptance Criteria

- [x] The "Add ingredient" button opens a new batch modal with a `<textarea>` of 5 visible rows.
- [x] Submitting parses the textarea by newlines, trims each line, and skips empty/whitespace-only lines.
- [x] Each non-empty line triggers a `POST /api/ingredients` call (parallel via `Promise.allSettled`).
- [x] 409 responses (duplicate name) are silently ignored - no error shown.
- [x] Any other error (e.g. 400 validation) is surfaced inline below the textarea.
- [x] On success (at least one ingredient created, or all skipped as duplicates), the modal closes and the list reloads.
- [x] If all lines are empty/whitespace after trimming, the form shows a validation error and does not submit.
- [x] The existing Edit modal (`IngredientFormModal`) is unchanged - single `Input` field, same behavior.
- [x] Translation keys added to `en.json` and `fr.json`.

## Data Model

No data model changes. Uses the existing `Ingredient` entity.

## API Contract

No new endpoints. Reuses existing:

| Method | Route | Request body | Success response | Error responses | Auth |
| --- | --- | --- | --- | --- | --- |
| POST | /api/ingredients | `{ "name": string }` | `201 { "id": uuid, "name": string }` | `400 { "message" }`, `409 { "message" }` | ROLE_USER |

Called once per non-empty line via `Promise.allSettled`.

## UI / UX

- **Batch modal**: same `Dialog` shell as `IngredientFormModal`. Title: `t("addBatchTitle")`. Body: `<Textarea rows={5} placeholder={t("batchPlaceholder")} />`. Footer: Cancel + Save buttons.
- **Error state**: a single inline error below the textarea when a non-409 API error occurs (e.g. name too long).
- **Loading state**: Save button disabled + spinner while submitting.
- **Modal closes** on success (including the all-duplicates case).
- **Edit modal** (`IngredientFormModal`) is untouched - it keeps the single `Input` field.

## Access & Permissions

Same as existing ingredient management - all authenticated users (ROLE_USER).

## Constraints & Edge Cases

- If every submitted line is a duplicate (409): all skipped, modal closes, list unchanged (no visible error).
- If a line exceeds 100 chars: the API returns 400; surface the message inline below the textarea.
- Submitting an entirely empty textarea: blocked client-side with a validation error ("Enter at least one ingredient name").
- Whitespace-only lines: trimmed and skipped before API calls.

## Out of Scope

- Per-line error highlighting in the textarea.
- Editing multiple ingredients at once.
- Any backend changes.

## Analog in Codebase

Follows the same `Dialog` + hook pattern as `IngredientFormModal` / `useIngredientFormModal`. The new hook mirrors the same structure but uses a raw textarea string instead of a typed RHF `Input`.

## Open Questions

- None.

## Implementation Notes

- New files: `IngredientBatchModal.tsx` + `hooks/useIngredientBatchModal.ts` (colocated under `ingredients/components/`).
- `IngredientsContent.tsx`: swap the "add" `IngredientFormModal` for `IngredientBatchModal`. Edit and delete modals stay unchanged.
- `useIngredientsContent.ts`: add a `handleAddBatch(names: string[])` mutation that calls `Promise.allSettled` and ignores 409s.
- Schema: add `ingredientBatchSchema = z.object({ names: z.string() })` in `src/schemas/ingredient.ts` with a custom `superRefine` that ensures at least one non-empty line after trimming.
- New translation keys needed (both `en.json` and `fr.json`): `addBatchTitle`, `batchPlaceholder`, `batchEmptyError`.
