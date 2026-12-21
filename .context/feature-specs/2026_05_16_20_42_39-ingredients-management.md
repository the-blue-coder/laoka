---
status: done
---

# 001 - Ingredients Management

## Goal

Allow users to build and maintain a shared ingredient list that serves as the source pool for daily laoka shuffling.

## User Stories

- As a user, I can add an ingredient (name only) to the shared list.
- As a user, I can edit an existing ingredient name.
- As a user, I can delete an ingredient that is not referenced in any daily entry.
- As a user, I can see all ingredients sorted alphabetically.

## Acceptance Criteria

- [x] `/ingredients` page shows all ingredients sorted alphabetically.
- [x] "Add" button opens an inline form or modal; submitting creates the ingredient.
- [x] Ingredient name: required, max 100 chars, unique (case-insensitive per the shared list).
- [x] Each ingredient has an edit action that allows renaming in place or via modal.
- [x] Each ingredient has a delete action behind a confirmation modal (reuse `DeleteModal`).
- [x] Deleting an ingredient that is referenced in at least one daily entry is blocked - API returns 409 and the UI shows an error message.
- [x] Empty state: "No ingredients yet. Add your first one." with the Add button.
- [x] Sidebar nav updated: "Ingredients" item added, "Dashboard" renamed to "Today's Laoka", Settings link changed to `/settings`.

## Data Model

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| Ingredient | id | UUID | PK |
| Ingredient | name | string | required, max 100, unique case-insensitive |
| Ingredient | createdAt | DateTimeImmutable | auto via lifecycle callback |
| Ingredient | updatedAt | DateTimeImmutable | auto via lifecycle callback |

## API Contract

| Method | Route | Request body | Success response | Error responses | Auth |
| --- | --- | --- | --- | --- | --- |
| GET | /api/ingredients | - | `200 { "member": [{ "id": uuid, "name": string, "createdAt": string }], "totalItems": n }` | `401` | ROLE_USER |
| POST | /api/ingredients | `{ "name": string }` | `201 { "id": uuid, "name": string, "createdAt": string }` | `400 { "message" }`, `401`, `409 { "message" }` | ROLE_USER |
| PUT | /api/ingredients/{id} | `{ "name": string }` | `200 { "id": uuid, "name": string, "updatedAt": string }` | `400 { "message" }`, `401`, `404`, `409 { "message" }` | ROLE_USER |
| DELETE | /api/ingredients/{id} | - | `204` | `401`, `404`, `409 { "message": "Ingredient is used in one or more entries" }` | ROLE_USER |

## UI / UX

- **`/ingredients` page**: full-width list of ingredient chips or rows with edit/delete icons.
- **Add form**: appears inline at the top or as a small modal; single `name` field + submit.
- **Edit**: clicking the edit icon on a row opens the same form pre-filled.
- **Delete**: clicking delete on a row opens `DeleteModal` for confirmation.
- **Loading state**: spinner while fetching.
- **Error state**: inline error message on form fields; toast or inline error for delete failures (e.g. 409).
- **Empty state**: centered message + Add button.

## Access & Permissions

All authenticated users (ROLE_USER) can read and write the shared ingredient list. Ownership is not scoped per user - this is a single shared list for the couple.

## Constraints & Edge Cases

- Duplicate name (case-insensitive): blocked at the API level with a 409; the form shows the error message inline.
- Ingredient referenced in a daily entry: deletion blocked (409); UI shows the error returned by the API.
- Empty list + Today's Laoka shuffle: handled in spec 002.

## Out of Scope

- Ingredient categories or units.
- Per-user ingredient lists.
- Soft delete / archiving.

## Analog in Codebase

No full-feature analog exists yet. Follow the `User` entity pattern for the Doctrine entity, and model the page structure after the `(dashboard)/dashboard/page.tsx` placeholder - component colocation, hooks per page, services per section.

## Open Questions

- [ ] Delete 409 "in use" guard - `IngredientService::delete()` currently removes without checking DailyEntry references. Add the check when spec 002 (DailyEntry) is implemented: inject `DailyEntryRepository`, query the join table, throw `ConflictHttpException` if any rows exist.

## Implementation Notes

- The ingredient list is shared (not per-user) - no owner FK on the entity.
- Uniqueness check must be case-insensitive; use `LOWER()` in the Doctrine query or a DB-level unique index on `LOWER(name)`.
- The 409 on DELETE (ingredient in use) must come from the service layer checking the DailyEntry join table before calling `EntityManager::remove`.
- Sidebar nav changes live in `DashboardLayoutClient.tsx` - update `navItems` array with translated labels and correct hrefs.
