---
status: done
---

# 003 - Settings - Language

## Goal

Give users a Settings section with a cashpoint-style layout where they can switch the app language.

## User Stories

- As a user, I can navigate to Settings from the sidebar.
- As a user, I can select my preferred language (English or French).
- As a user, the app switches to the selected language immediately and stays on the same page.

## Acceptance Criteria

- [x] `/settings` redirects to `/settings/language`.
- [x] The settings layout has a left sidebar nav (identical to cashpoint: `w-48`, active link highlighted with `bg-accent`) containing a "Language" item.
- [x] The Language page shows a select input pre-filled with the current locale.
- [x] Options: "English" (`en`) and "Français" (`fr`).
- [x] Selecting a language and pressing Save redirects the user to the same path in the new locale using next-intl's router.
- [x] Success feedback shown after save (inline message or brief toast).
- [x] The main sidebar nav item "Settings" now points to `/settings` (updated from the old `/dashboard/settings`).
- [x] **Boilerplate update**: the boilerplate gets the same settings layout + language page added; `INIT.md` is updated so the language settings page is only included when i18n = Yes, and stripped (along with the Settings nav item) when i18n = No.

## Data Model

No new backend entities. Language preference is stored in the URL locale path managed by next-intl. No backend call needed.

## API Contract

None. Language switching is entirely frontend (next-intl `useRouter().replace` to the locale-prefixed path).

## UI / UX

- **Settings layout** (`settings/layout.tsx`): same structure as cashpoint - `flex gap-6` wrapper, `<aside w-48>` with a `<nav>` of `<Link>` items, and a `<div flex-1>` for content. Active link: `bg-accent text-accent-foreground font-medium`.
- **Settings page** (`settings/page.tsx`): `redirect('/settings/language')`.
- **Language page** (`settings/language/page.tsx`): title "Language", a `<Select>` (shadcn/ui) with locale options, a Save button. Same form structure as cashpoint `profile/page.tsx` - `space-y-4`, `max-w-lg`, `Label` + `Select` + `Button`.
- **`useSettingsLayout` hook**: returns `navItems` with only `{ href: '/settings/language', label: t('nav.language') }` for now. Uses `usePathname` to determine active link.

## Access & Permissions

All authenticated users. No ownership rules.

## Constraints & Edge Cases

- Language change navigates to the same route in the new locale - use next-intl `useRouter().replace(pathname, { locale: newLocale })` to avoid a full page reload where possible.
- The settings sidebar nav must use translated labels via `useTranslations('nav')`.

## Out of Scope

- Profile settings (name, email, avatar).
- Theme settings.
- Notification preferences.

## Analog in Codebase

Cashpoint `settings/` directory is the direct analog. Mirror the layout, hook, and page structure exactly.

Files to create:
- `src/app/[locale]/(dashboard)/settings/layout.tsx`
- `src/app/[locale]/(dashboard)/settings/page.tsx`
- `src/app/[locale]/(dashboard)/settings/hooks/useSettingsLayout.ts`
- `src/app/[locale]/(dashboard)/settings/language/page.tsx`
- `src/app/[locale]/(dashboard)/settings/language/hooks/useLanguagePage.ts`

## Open Questions

- None.

## Implementation Notes

- The `useSettingsLayout` hook reads `usePathname()` and checks `pathname.startsWith(href)` for the active state - same as cashpoint.
- Language change: call `router.replace(pathname, { locale: newLocale })` from next-intl navigation. No form submission to the backend.
- Add `nav.language` translation key to both `en.json` and `fr.json`.
- **Boilerplate changes** (apply in `D:\Me\Projects\mine\boileplates\symfony-nextjs-starter`):
  1. Add the same `settings/` directory structure to `frontend/src/app/[locale]/(dashboard)/`.
  2. In `INIT.md` §A3, under "i18n / next-intl (§A1.12)" > "No": add a bullet to also delete `src/app/[locale]/(dashboard)/settings/` and remove the "Settings" item from the sidebar nav.
  3. In `INIT.md` §A3, under "i18n / next-intl (§A1.12)" > "Yes": no change needed (settings/language is kept).
