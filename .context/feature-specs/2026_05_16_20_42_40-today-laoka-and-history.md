---
status: done
---

# 002 - Today's Laoka and History

## Goal

Give users an animated, fun daily interface to shuffle a random selection of ingredients for today's laoka, save it, and browse past entries.

## User Stories

- As a user, I can see today's laoka card on the dashboard with N ingredient slots.
- As a user, I can change the slot count from 1 to 6 (default: 2).
- As a user, I can press Shuffle to randomly fill the slots from my ingredient list, with animation.
- As a user, I can press Save to record today's selection.
- As a user, I can reshuffle or edit after saving - the entry updates.
- As a user, I can scroll down to see a history of past laoka entries sorted newest first.

## Acceptance Criteria

- [x] Dashboard (`/dashboard`) shows a "Today's Laoka" card with N ingredient slots (default 2).
- [x] A count selector (1-6) lets the user choose how many ingredients to include; changing it re-renders the slots.
- [x] The Shuffle button picks N random ingredients from the full ingredient list (no repeats).
- [x] Each shuffle triggers an animation - ingredient cards flip or slide in (CSS transitions or Framer Motion).
- [x] If today already has a saved entry, the page loads pre-filled with those ingredients and shows "Saved" state.
- [x] The Save button is enabled only when all slots are filled (i.e. after at least one shuffle).
- [x] On Save, a POST is made if no entry exists for today, or a PUT if one already exists.
- [x] A "History" section below shows past entries (date + ingredient chips) sorted descending by date.
- [x] History is paginated or shows the last 30 entries with a "Load more" option.
- [x] Empty ingredient list state: disable Shuffle and show a prompt linking to `/ingredients`.
- [x] If ingredient count < slot count: shuffle uses all available ingredients and fills remaining slots with a placeholder visual.

## Data Model

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| DailyEntry | id | UUID | PK |
| DailyEntry | date | date | unique - one entry per calendar day |
| DailyEntry | ingredients | Ingredient[] | ManyToMany, 1-6 items |
| DailyEntry | createdAt | DateTimeImmutable | auto via lifecycle callback |
| DailyEntry | updatedAt | DateTimeImmutable | auto via lifecycle callback |

## API Contract

| Method | Route | Request body | Success response | Error responses | Auth |
| --- | --- | --- | --- | --- | --- |
| GET | /api/daily-entries | `?date=YYYY-MM-DD` (optional filter) | `200 { "member": [{ "id": uuid, "date": string, "ingredients": [{ "id": uuid, "name": string }] }], "totalItems": n }` | `401` | ROLE_USER |
| POST | /api/daily-entries | `{ "date": "YYYY-MM-DD", "ingredientIds": [uuid, ...] }` | `201 { "id": uuid, "date": string, "ingredients": [...] }` | `400 { "message" }`, `401`, `409 { "message": "An entry already exists for this date" }` | ROLE_USER |
| PUT | /api/daily-entries/{id} | `{ "ingredientIds": [uuid, ...] }` | `200 { "id": uuid, "date": string, "ingredients": [...] }` | `400 { "message" }`, `401`, `404` | ROLE_USER |

## UI / UX

- **Today's Laoka card**: warm card with a playful header ("What are we having today?"), a count stepper (1-6), ingredient slots displayed as chips/cards, a Shuffle button (with a dice or shuffle icon), and a Save button.
- **Ingredient slot animation**: on shuffle, each slot card flips (rotateY 180deg) or slides up/down to reveal the new ingredient name. Stagger the animations by 50-100ms per slot for a cascading effect.
- **Saved state**: after saving, the Save button changes to "Saved" (with a checkmark) and becomes re-editable on the next shuffle.
- **History section**: title "Recent entries", grid or list of past days, each showing the date (formatted as "Monday, May 12") and its ingredient chips. Clicking a date has no action (read-only).
- **Responsive**: single-column on mobile, the today card takes full width.

## Access & Permissions

All authenticated users can read and write all daily entries (shared app for a couple - no per-user scoping).

## Constraints & Edge Cases

- Only one entry per date: POST returns 409 if a duplicate date is sent; the frontend should detect today's existing entry on load and use PUT instead.
- Max 6 ingredients: enforced backend (validation) and frontend (count selector max = 6).
- Ingredient count > available ingredients: shuffle fills as many slots as possible; remaining slots show a "?" placeholder. Save is still allowed.
- Empty ingredient list: Shuffle is disabled; a prompt links to `/ingredients`.

## Out of Scope

- Editing past entries (history is read-only).
- Notifications or reminders to fill today's entry.
- Sharing or exporting the history.

## Analog in Codebase

Closest entity pattern: `User` entity. Follow the same lifecycle callbacks and UUID generator. For the frontend, use `(dashboard)/dashboard/page.tsx` as the base page slot.

## Open Questions

- None.

## Implementation Notes

- Spec 001 (Ingredients) must be implemented first - this feature depends on the ingredient list existing.
- Load today's existing entry on mount: call `GET /api/daily-entries?date=<today>` and check `member[0]` - if present, pre-fill state and store the entry `id` for subsequent PUT calls.
- The shuffle is purely client-side: pick N items at random from the fetched ingredient list (no backend call needed for the shuffle itself).
- For animation, prefer a CSS-only approach (Tailwind `transition` + toggling a class) to avoid adding Framer Motion if not already in the project. If the animation needs more complexity, add Framer Motion.
- DailyEntry-Ingredient is a ManyToMany join table. Do not cascade delete from Ingredient side (ingredients must be protected from deletion when referenced - see spec 001).
