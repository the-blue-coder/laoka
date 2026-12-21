---
status: done
---

# 004 - Today Edit Mode and History Pagination

## Goal

Replace the always-visible Shuffle + Save buttons with a proper saved/editing state on the Today card, and redesign the History page as a paginated table with an opacity overlay instead of a spinner.

## User Stories

- As a user, after saving today's laoka, I see an Edit button instead of Shuffle + Save, so I know the entry is locked in.
- As a user, I can click Edit to go back to the Shuffle + Save mode with my current ingredients pre-filled, so I can reshuffle or keep them and save again.
- As a user, the next day the card shows Shuffle + Save again because there is no entry for today yet.
- As a user, I can browse the history as a paginated table (50 entries per page) sorted newest first.
- As a user, when I navigate between history pages the table dims slightly while loading - no spinner interrupts my reading.

## Acceptance Criteria

- [x] Today card: when `todayEntry` exists and the user is not editing, only an Edit button is shown (no Shuffle, no Save).
- [x] Today card: clicking Edit shows Shuffle + Save with slots pre-filled from the saved entry; the slot count and ingredients match the saved entry.
- [x] Today card: after a successful save in Edit mode, the card returns to the saved state (Edit button only).
- [x] Today card: when there is no entry for today, the normal Shuffle + Save flow is shown unchanged.
- [x] History page: entries are displayed in a table with two columns - Date and Ingredients.
- [x] History page: 50 entries per page, excluding today's date.
- [x] History page: numbered pagination controls (Previous / page numbers / Next) below the table.
- [x] History page: during a page transition, the table renders at reduced opacity (no spinner); pagination controls remain visible and usable.
- [x] History page: initial load still uses the full-screen loading spinner (no data yet).
- [x] History page: empty state message when no entries exist.

## Data Model

No changes to the data model.

## API Contract

No new endpoints. One change to how the history query is called:

| Method | Route | Change |
| --- | --- | --- |
| GET | /api/daily-entries | `itemsPerPage` changes from 30 to 50; add `date[strictly_before]=<today>` filter to exclude today server-side |

Updated call in `dailyEntriesService.getHistory`:
```
/api/daily-entries?date[strictly_before]=<YYYY-MM-DD>&itemsPerPage=50&page=<n>
```

## UI / UX

**Today card - saved state (todayEntry exists, not editing):**
- Slot count selector: hidden (read-only display is fine, or keep it visible but disabled - hidden is cleaner).
- Ingredient slots: visible, pre-filled, no animation.
- Actions row: single Edit button (pencil icon).

**Today card - editing state (todayEntry exists, user clicked Edit):**
- Slot count selector: visible and active.
- Ingredient slots: pre-filled from saved entry, shuffleable.
- Actions row: Shuffle + Save buttons (same as normal flow).
- Save success: `isEditing` → false, back to saved state.

**Today card - no entry for today:**
- Unchanged from current behaviour (Shuffle + Save).

**History page - table:**
- `<table>` with `<thead>` (Date | Ingredients) and `<tbody>`.
- Date cell: formatted as "Monday, May 12" (same as before).
- Ingredients cell: ingredient chips with `+` separator between them (same chip style as current).
- Empty ingredients: show "No ingredients" in muted text.

**History page - pagination:**
- Row of controls below the table: Previous button | page numbers | Next button.
- Current page highlighted. Show at most 5 page numbers; use ellipsis for large ranges.
- Previous disabled on page 1; Next disabled on last page.

**History page - opacity overlay during page transition:**
- While `isFetching && !isInitialLoad`: apply `opacity-50 pointer-events-none transition-opacity` on the `<table>` element.
- Pagination controls stay at full opacity so the user can still navigate.

## Access & Permissions

Unchanged - all authenticated users.

## Constraints & Edge Cases

- Today's entry is excluded from history via `date[strictly_before]=<today>` query param (server-side, avoids count discrepancy with client-side filtering).
- If the user is on page 2+ and saves a new entry for today, the history count changes but pagination adjusts naturally on next render.
- `isFetching` is `true` on every page change (TanStack Query re-fetches when `queryKey` changes). `isLoading` is only `true` on the very first fetch (no cached data). Use `isFetching && !isLoading` for the opacity overlay.

## Out of Scope

- Editing past entries from the History page (read-only).
- Inline editing of slot ingredients without shuffling.
- Keyboard navigation of the history table.

## Analog in Codebase

- `useTodayLaokaCard.ts` already manages `isSaved` / `hasShuffled` state - add `isEditing` alongside those.
- `useHistorySection.ts` already uses TanStack Query with pagination - refactor from accumulative to page-based; use `isFetching` for the overlay.

## Open Questions

- None.

## Implementation Notes

- `isEditing` lives in `useTodayLaokaCard`. Default: `false`. Set to `true` on `handleEdit`. Set back to `false` on successful save.
- In saved-but-not-editing state, the slot count selector should be hidden to keep the UI clean; the slots are just decorative/informational.
- For pagination page numbers, implement a simple helper that generates the array of page numbers with ellipsis (e.g. `[1, '...', 4, 5, 6, '...', 10]`). Keep it in the component or a small util - no external pagination library needed.
- Translation keys to add: `edit`, `previousPage`, `nextPage`. Keys to remove: `loadMore`, `loadingMore`.
- The `getHistory` service method signature changes: add `today` param to build the `date[strictly_before]` filter.
