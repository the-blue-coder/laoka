# Next.js

> Builds on `react.md`, which applies in full: the hook/component split, one-liner effects, derived values in the hook, pure helpers, one component per file, and the component rules. This file adds the Next.js specifics, and replaces its State management, configuration-value, and File and folder structure rules (islands, feature folders), along with the matching Quick Reference rows.

### Server vs Client components - default to server

RSC flips the React model: **the server does the heavy work, the client handles interactivity only.**

- **Fetch data on the server.** Never fetch in a `useEffect` what you can `await` in a Server Component.
- **Keep client components small and leaf-level.** A `"use client"` boundary wraps only the interactive part.
- **Never leak server logic into the client.** DB queries, secret env vars, heavy business logic - server only.
- **Avoid unnecessary state.** If a value can be derived from server data or URL params, no `useState` needed.
- **Stream UI instead of blocking.** Use `<Suspense>` with `loading.tsx` or inline fallbacks.

**Default rule**: no interactivity → server. Needs interaction → `"use client"`.

Never add `"use client"` preemptively. Start server-side; only opt into client when required.

**Checklist - before adding `"use client"`:**

- [ ] Uses `useState`, `useEffect`, `useRef`, event handlers, or browser APIs? If no → stays on server.
- [ ] Can data fetching move to the nearest Server Component parent? If yes → do it.
- [ ] Is the boundary as narrow as possible? If no → extract the interactive part.
- [ ] Secret env vars or DB access visible? If yes → move to server.

### Authentication

- Auth guard lives in `src/proxy.ts` - Clerk middleware protects routes and handles redirects (combined with next-intl routing).
- **Clerk** handles auth, JWT, and OAuth providers - never implement custom auth flows (see `security.md` → *Auth mechanism - Clerk JWT*).

### Page titles - section-level metadata

**Every section must show `{Section} - {APP_NAME}` in the browser tab, never just `{APP_NAME}`.**

- The root layout sets a title **template**, not a static string: `` metadata.title = { default: APP_NAME, template: `%s - ${APP_NAME}` } ``. Never hardcode the app name as a plain string here - import `APP_NAME` from its constants file.
- Each top-level section under the dashboard route group (e.g. `dashboard/`, `settings/`, ...) that needs its own tab title gets a **thin Server Component `layout.tsx`** exporting `generateMetadata` - nothing else changes about how that section renders.
- **Reuse the existing sidebar nav translation key** for the title - never introduce a separate string. This keeps the tab title and the sidebar label in permanent sync and keeps the title localized for free.
- `generateMetadata` only works in a **Server Component**. If the section's layout currently does interactive work and is `"use client"`, split it: keep the interactive JSX in a sibling `*LayoutClient.tsx` client component, and reduce `layout.tsx` itself to a server wrapper that exports `generateMetadata` and renders `<XLayoutClient>{children}</XLayoutClient>`. This mirrors the existing `(dashboard)/layout.tsx` + `DashboardLayoutClient.tsx` split, one level deeper.
- Leaf pages inside a titled section need **no metadata of their own** - they inherit the section's title via the template.
- Transient pages with no real UI (e.g. a redirect-only page) do not need a section layout.

### ⚠️ Share image (`og:image`) - ONE static PNG for the whole site, at the app root

**The site has exactly ONE share image: the static file `src/app/opengraph-image.png` (1200x630), at the root of `src/app/`, next to `icon.svg`, `robots.ts` and `sitemap.ts`. NEVER create an `opengraph-image.*` or `twitter-image.*` file in a route segment, a route group or a page folder, NEVER create a per-page file that only re-exports it, and do NOT generate it with an `opengraph-image.tsx` (`ImageResponse`).**

- **Why a static PNG, not a `.tsx`:** the image is the same for every page (the logo mark and the wordmark) and the brand colors rarely change. A static file needs no code and no runtime rendering. **Whenever the brand colors, the logo or the app name change, re-export the PNG and replace the file in the SAME change** (from the design tool, or by rendering it once and saving it): it is a copy of the brand, so it goes stale silently otherwise. Check it by opening the file after the change. Use a generated `opengraph-image.tsx` ONLY if the owner explicitly asks for a per-page image that shows page data (for example the page title); record that decision in `ui-context.md`.
- **Why at the app root:** Next.js finds the file by its name and location. A file inside a route group gets a hashed route (`/opengraph-image-1ptsfv`), and a file inside `[locale]` gets a locale-prefixed one, so neither has a stable URL. At the app root it is always served at `/opengraph-image.png`. The proxy `matcher` already skips files with a `.png` extension, so the locale middleware never rewrites it.
- **Why pages name it in their metadata:** a page whose metadata sets `openGraph` (every public page does, for `og:url`) no longer inherits the app root's image file. So the one page metadata builder in `src/lib/utils.ts` (for example `buildPageMetadata`) always adds `openGraph.images` with the site image, from one constant in `src/constants/app.ts` (for example `OG_IMAGE = { path: "/opengraph-image.png", width: 1200, height: 630 }`). Never write the image path, width or height anywhere else.
- **A page that needs a different image** passes its own static image to the metadata builder (a file in `public/`). It never adds an `opengraph-image.*` file next to the page.
- **Check after any change:** `pnpm build`, `pnpm exec next start`, then `curl` the image URL (expect `200 image/png`) and each public page (expect exactly one `og:image` pointing to it).

### Loading gates - prevent content flash

**Screens must never render content until all async dependencies are fully resolved.** Rendering with partial/empty data causes a visible flash followed by a loading state, which is worse than showing a spinner from the start.

---

> ## ⛔ NEVER USE `isLoading` ON A CONDITIONAL QUERY - USE `isPending`
>
> Gate on "there is no data yet", never on a flag that is `false` while the query is disabled. In TanStack Query, `isLoading = isPending && isFetching`. When a query is disabled (e.g. while the session is still loading), `isFetching` is `false` → **`isLoading` is `false` even though there is no data yet** → your component sees an empty array and renders the empty state for one frame before the real data arrives.
>
> ```ts
> // ❌ WRONG - flashes empty state while query is disabled
> const { data, isLoading } = useQuery({ enabled: !!user, ... })
>
> // ✅ CORRECT - stays pending until data is actually available
> const { data, isPending: isLoading } = useQuery({ enabled: !!user, ... })
> ```
>
> **Every `useQuery` with an `enabled:` condition MUST alias `isPending` as `isLoading`. No exceptions.**

---

**The Clerk trap**: `isSignedIn` is `undefined` while Clerk initialises. Queries guarded by `enabled: !!isSignedIn` have not started during that window, which makes the `enabled:` flash bug above even more likely - always combine the `isPending` fix with Clerk's own loaded gate.

**Rule**: every authenticated screen must include `!isLoaded` (Clerk) in its loading gate.

```ts
const { isLoaded, isSignedIn } = useAuth();

const { isPending: isLoadingA } = useQuery({ enabled: !!isSignedIn, ... });
const { isPending: isLoadingB } = useQuery({ enabled: !!isSignedIn, ... });

// Correct - Clerk + all queries
const isLoading = !isLoaded || isLoadingA || isLoadingB;
```

```tsx
// Component gate - one check, no partial renders
if (isLoading) return <LoadingSpinner />;
return <ActualContent />;
```

- A single top-level `if (isLoading)` guard is enough - no need for skeleton states in each sub-component.

### Cache invalidation - cross-domain query keys

---

> ## ⛔ A QUERY THAT EMBEDS DATA FROM ANOTHER DOMAIN GOES STALE WHEN THAT DOMAIN MUTATES - INVALIDATE BOTH
>
> TanStack Query caches each `queryKey` independently with a non-zero `staleTime` (see `useQueryProvider`). If endpoint A's response embeds a value that actually lives in domain B (a name, a preference, a derived total, a setting...), then mutating B through B's hook does **not** refresh A's cache - the user sees stale data until the TTL lapses or they hard-reload (F5).
>
> ```ts
> // ❌ WRONG - only invalidates this hook's own domain
> const updateMutation = useMutation({
>   mutationFn: updateProfile,
>   onSuccess: () => {
>     queryClient.invalidateQueries({ queryKey: QUERY_KEY }); // ["profile"]
>   },
> });
>
> // ✅ CORRECT - also invalidates every cache that embeds this domain's data
> const updateMutation = useMutation({
>   mutationFn: updateProfile,
>   onSuccess: () => {
>     queryClient.invalidateQueries({ queryKey: QUERY_KEY });
>     // <Aggregate> embeds profile-derived fields (e.g. display preferences, denormalized names) - it goes stale too
>     queryClient.invalidateQueries({ queryKey: AGGREGATE_QUERY_KEY_PREFIX }); // prefix match, all ids
>   },
> });
> ```
>
> **Before writing or reviewing ANY mutation's `onSuccess`, ask: "which OTHER endpoints' responses embed a field this mutation can change?" Trace it through the backend serializer/service, not just the frontend type - embedding is often invisible from the type alone (a service can reach into a related entity and inline its name/preference into a response without that relation showing up in the DTO). Invalidate every one of them. No exceptions.**

---

- Export a **prefix** alongside every parametrized `queryKey` factory (e.g. `AGGREGATE_QUERY_KEY_PREFIX = ["aggregate"]` next to `aggregateQueryKey = (id) => [...AGGREGATE_QUERY_KEY_PREFIX, id]`) so cross-domain invalidation can target *all* instances with `invalidateQueries({ queryKey: PREFIX })` (TanStack Query prefix-matches by default) without knowing every concrete id.
- The typical shape: a settings/profile mutation only invalidates its own `queryKey`, while some other aggregate/detail endpoint embeds one of the fields it just changed (a display preference, a denormalized name, a snapshot rate...); the user changes the setting, navigates back to the screen that embeds it, and sees the old value until F5. It is **not** limited to settings/profile screens - it applies equally to renames of denormalized entity names embedded elsewhere, rate/price changes embedded in computed totals, and parent-record edits embedded in derived/aggregate views. Whenever you add a new field to a serialized response by reaching into another entity, you are creating a new cross-domain dependency - update the owning mutation's invalidation list in the same change.

### i18n - file locations

| File / dir | Purpose |
| --- | --- |
| `src/lib/i18n.ts` | next-intl config in one file - `defineRouting` (locales, defaultLocale), `createNavigation` (exports `Link`, `redirect`, `usePathname`, `useRouter`), and `getRequestConfig` (server-side locale + message loading) |
| `src/i18n/en.json`, `src/i18n/fr.json` | Translation files, one per locale |

- `next.config.ts` points the next-intl plugin at `./src/lib/i18n.ts`.
- Dynamic import path: `` `../i18n/${locale}.json` `` (relative from `src/lib/i18n.ts`).
- Never put message files in `public/` or outside `src/i18n/`.
- Always import `Link`, `usePathname`, `useRouter`, `redirect` from `@/lib/i18n` - never from `next/link` or `next/navigation` in components that need locale awareness.

### ⚠️ Hook/Component Split - Next.js additions

The split of `react.md` is THE MOST CRITICAL RULE here too. In Next.js:

- The hook also holds `useRouter` and `usePathname`.
- **The props type lives in the component file; the hook aliases it.** The component declares and exports its props type (`export type TMyComponentProps = {...}`, at the bottom of `MyComponent.tsx`). The hook file imports it with `import type { TMyComponentProps } from "@/components/.../MyComponent"` and declares `type TUseMyComponentProps = TMyComponentProps;`, used as its argument type. The hook never redefines the props shape: no duplicated `{ ... }` literal, and no inversion where the component imports the props type from the hook file. When the hook needs only a subset of the props, alias that subset (`type TUseMyComponentProps = Pick<TMyComponentProps, "id">`). The component-to-hook and hook-to-component links are one runtime import and one type-only import, so there is no runtime cycle.
- The checklist of `react.md` gains one item: the hook file is in a `hooks/` folder next to the component (see "Hook file placement"), never beside it.

### Hook file placement - every `use[ComponentName]` lives in a `hooks/` folder

**A component's hook is never a sibling of the component.** It goes in a `hooks/` folder next to the component, one hook per file, named after the component (`MyComponent.tsx` -> `hooks/useMyComponent.ts`). This applies to every component folder (`src/components/[domain]/`, `src/app/.../components/`) and to page and layout hooks (`src/app/.../hooks/use[PageName].ts`).

| The hook is for... | It lives in |
| --- | --- |
| A reusable component | `src/components/[domain]/hooks/use[ComponentName].ts` |
| A component colocated with one page | `src/app/.../components/hooks/use[ComponentName].ts` |
| One page or layout | `src/app/.../hooks/use[PageName].ts` |
| Several pages or domains (data hooks such as `useProjects`) | `src/hooks/use[Domain].ts` |

Import it by its full path, as a default export: `import useMyComponent from "@/components/[domain]/hooks/useMyComponent";`.

```
src/components/lists/
├── ListDetail.tsx
├── SubscriberRow.tsx
└── hooks/
	├── useListDetail.ts
	└── useSubscriberRow.ts
```

- ❌ `src/components/lists/useListDetail.ts` - a hook next to its component.
- ❌ A `*.test.tsx` inside `src/` (including in `hooks/`): see `react.md` → "Test file placement".
- ✅ `src/components/lists/hooks/useListDetail.ts`.

### Page-header-title hook call order

The page-header-title hook (e.g. `usePageHeaderTitle(t("title"), isPageLoading)`) must be called **immediately after** the component's main data/state hook destructuring - nothing in between.

```tsx
// ✅ correct
const { isPageLoading, stats, t, ... } = useDashboardStats();
usePageHeaderTitle(t("title"), isPageLoading);

// ❌ wrong - other code sits between the two hook calls
const { isPageLoading, stats, t, ... } = useDashboardStats();
useEffect(() => { ... }, []);
usePageHeaderTitle(t("title"), isPageLoading);
```

This keeps the title-setting call visually anchored to the `t`/`isPageLoading` values it depends on, regardless of how many `useEffect`s or early returns follow.

### Pure helper functions - `src/lib/utils.ts`, dates excepted

The pure helpers of `react.md` go in `src/lib/utils.ts`. **Date helpers are the exception: every helper that imports Moment.js lives in `src/lib/dates.ts`, never in `src/lib/utils.ts`.** Dates are displayed and computed through Moment.js, never raw `Date` methods (for display or arithmetic). Nearly every file imports `utils.ts` (for `cn` alone), so a library imported there loads into every client bundle; `dates.ts` loads it only where a date is shown.

```ts
// ❌ wrong - moment in src/lib/utils.ts loads it into every file that imports cn
import moment from "moment";
export const formatDate = (d: string) => moment(d).format("MMM D");

// ✅ correct - in src/lib/dates.ts
import moment from "moment";
export const formatDate = (d: string) => moment(d).format("MMM D");
```

## State Management

| What | Tool | Rule |
|---|---|---|
| Server state (client pages) | TanStack Query | Never use in Server Components |
| Server state (SSR pages) | Native `fetch` in Server Components | No TanStack Query here |
| Global client state | Zustand stores in `src/store/` | `useUIStore` (the session comes from Clerk, not a store) |
| Form state | React Hook Form + Zod (`src/schemas/`) | See Forms below |
| Local UI state | `useState` | Toggles/modals only - never for API data |

- **Never** use `useContext` for state that belongs in Zustand.

## Forms (React Hook Form + Zod)

- Schemas in `src/schemas/` - one file per entity.
- `useForm<T>({ resolver: zodResolver(schema), defaultValues: {...} })`.
- Edit pages: `reset()` inside `useCallback` to populate on load.
- Field arrays: `useFieldArray({ control, name: "..." })`.
- Spread `{...register("fieldName")}` on inputs.
- `error={errors.fieldName?.message}` for validation messages.
- Hooks return `{ submitError, errors, isSubmitting, register, handleSubmit }` - **never expose raw `form` object**.

**Loading state on form submit**

- On success: **never** call `setIsLoading(false)` - keep disabled until navigation completes.
- On error: set `setSubmitError(...)` in catch - RHF resets `isSubmitting` automatically.
- Use `isNavigating`: set `true` before `router.push()`, never reset.
- Combine: `disabled={isSubmitting || isNavigating}`.
- **Never use `finally`** to reset loading on forms that navigate on success.

### Every component is `const X: React.FC` - pages, layouts and special files included

**No exception.** `page.tsx`, `layout.tsx` (root layout too), `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`, `template.tsx`, providers and every shadcn/ui component are written as a typed arrow-function constant and exported with `export default` on the last line, except a generated multi-part shadcn/ui file, which keeps its named `export { ... }` (see `react.md` → *One component per file*). Without props it is `React.FC` all the same. Pages and layouts take the route props types Next.js generates when it offers them (such as `PageProps<"/route">` and `LayoutProps<"/route">` from `pnpm exec next typegen`), and a declared props type otherwise. An async Server Component is `const Page: React.FC<...> = async (...) => { ...; return ...; }` (React's types allow the Promise). Every component, async or not, has a block body with an explicit `return`, never an expression body (`=> (...)` or `=> <X />`), so every component reads the same way.

```tsx
// ❌ WRONG
export default function ListDetailRoutePage() {
	return <ListDetail />;
}

// ❌ WRONG - typed props but no React.FC
const AuthLayout = ({ children }: TAuthLayoutProps) => <main>{children}</main>;

// ✅ CORRECT - page without props
const ListDetailRoutePage: React.FC = () => {
	return <ListDetail />;
};

export default ListDetailRoutePage;

// ✅ CORRECT - layout with props
const RootLayout: React.FC<LayoutProps<"/">> = ({ children }) => {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
};

export default RootLayout;
```

Not components, so they stay plain functions: route handlers (`route.ts`: `export async function GET`), `generateMetadata`, `generateStaticParams`, `metadata`, the middleware/proxy, and the `icon`, `opengraph-image`, `sitemap`, `robots` and `manifest` file conventions. A reviewer treats any `function Component` declaration, any `export default function` page/layout and any untyped component constant as a violation and fixes it.

### Environment variables

- **Environment variables**: never read `process.env.NEXT_PUBLIC_*` directly in components. Extract to `src/constants/app.ts`.

### Services - `services/` next to the page that uses them

Data access lives in a `services/` folder inside the route segment that uses it: `src/app/.../[page]/services/[page].ts` (for example `ingredients/services/ingredients.ts`, `today/services/dailyEntries.ts`). A service exports the API calls for that segment through the shared fetch wrapper `src/lib/api.ts` (JWT injection, 401 redirect) and is called from the segment's hooks, never from a component body. A service used by several segments moves up to the nearest common segment.

- Never cast a response body to a type without checking it where the shape is not guaranteed; return a typed value and surface failures through the hook's `error` state, never swallow them.
- Zod schemas for forms live in `src/schemas/` (one file per domain).

### File and folder structure

- Components: a reusable one (several pages) in `src/components/[domain]/[Component].tsx`, one specific to a single page in `src/app/.../components/[Component].tsx`; their hooks per "Hook file placement".
- Pure helpers: `src/lib/utils.ts` - no `utils/` subfolder (dates excepted, see "Pure helper functions").
- Domain types: one file per domain in `src/types/` (`dailyEntry.ts`, `ingredient.ts`…) - never a catch-all `index.ts`. Domain types are for the data model only - a component's own props type (`TMyComponentProps`) and a hook's own return type stay in that component's/hook's own file, exported from there. Never derive a hook's return type in a separate shared file by importing the hook (`ReturnType<typeof useFoo>` written outside `useFoo.ts`) - that inverts the dependency, making the "types" file depend on the hook instead of the other way round.
- App-wide constants (app identity and `NEXT_PUBLIC_*` values such as `APP_NAME`): `src/constants/app.ts`. Domain constants in their own file in `src/constants/`. Server-only secrets never go in a constants file.

### Testing

Test file placement: `react.md` → *Test file placement*; App Router folders are mirrored like any other (`tests/app/(app)/app/[projectId]/hooks/useDashboard.test.ts`).

- **Jest + React Testing Library** (or the tool recorded in `## Testing` of `.context/architecture.md`), and Playwright for end-to-end user journeys; where each lives: `react.md` → "Test file placement".
- Unit tests for **hooks**, schemas, and state logic that carry business rules, and for components with behavior (conditions, interaction), through their public interface.
- ✅ Test (TDD for business-logic hooks/schemas/state; component tests after the logic they use): everything above. ❌ Skip: trivial utilities and glue code, simple CRUD, pure markup/styling components, config files.
- **The TDD loop is MANDATORY** for business logic and bug fixes (`.context/coding-conventions/tdd.md`): the tests of one acceptance criterion, minimum code, refactor, next criterion. Which journeys get E2E tests: `tdd.md`.

### Third-party libraries

| Library | Role |
|---|---|
| **BProgress** | Progress bar on route transitions; wrap in a client component, mount in root layout. |
| **next-intl** | i18n - all user-facing strings must go through it, never hardcode. |
| **react-cookie-consent** | Cookie consent - `CookieConsentBanner` in `src/components/layout/`; mount once in root layout. |
| **Clerk** | Auth (sessions, JWT, OAuth) - never implement custom auth flows. |
| **Moment.js** | Date/time display and arithmetic - see "Pure helper functions" (helpers in `src/lib/dates.ts`). |

### Theme flash prevention (dark/light mode)

Inject a **blocking inline** `<script>` in `src/app/layout.tsx` inside `<head>`, **before any stylesheet**, never `next/script`:

```tsx
<html lang="en" suppressHydrationWarning>
<head>
	<script
		dangerouslySetInnerHTML={{
			__html: `
				(function() {
					try {
						var t = localStorage.getItem('theme');
						if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
							document.documentElement.classList.add('dark');
						}
					} catch(e) {}
				})();
			`,
		}}
	/>
</head>
```

- `suppressHydrationWarning` on `<html>`: the script changes its `class` before React hydrates, which would otherwise log a hydration mismatch.

- Script must be **inline and blocking** - never `async` or `defer`.
- First child of `<head>`, before any `<link>` or `<style>`.
- Wrap in `try/catch` - `localStorage` can throw in private browsing.
- Zustand `useUIStore` theme state must initialize from `localStorage` on mount (in a `useEffect`), never from SSR.
- Tailwind: make the `dark:` variant follow the `.dark` class, configured the way the installed version does it.
- **Never** read `document` or `localStorage` at module level - SSR will throw.

---

## Quick Reference

| You're about to... | Instead |
|---|---|
| Add a date helper (Moment.js) to `src/lib/utils.ts` | Put it in `src/lib/dates.ts`: `utils.ts` is in every bundle |
| TanStack Query in a Server Component | Native `fetch` |
| Hardcode a user-facing string | Route through `next-intl` |
| Config values (locales…) in `lib/` | `src/lib/i18n.ts` |
| Put `const`/handler in component body | Move to `use[ComponentName]` |
| Create `use[ComponentName].ts` beside the component | Put it in a `hooks/` folder next to the component: `hooks/use[ComponentName].ts` |
| `onClick={() => doX()}` inline | Named handler in hook → `onClick={handleClick}` |
| `export default function Page()` / `function Layout()` / untyped `const Layout = ({ children }: TProps) =>` | `const Page: React.FC<PageProps<"/route">> = ...; export default Page;` - `React.FC` on every component, special files included |
| Effect body with a listener/timer/subscription/condition in the component | One-liner `useEffect(() => handleStartX(), [handleStartX])`; the logic and cleanup live in the hook handler |
| Class-name ternary or lookup (`isActive ? ... : ...`) in the JSX | Compute it in the hook, return a `xClassName` value |
| `useState` for API data | TanStack Query (client) or native `fetch` (SSR) |
| `useContext` for auth/UI state | Clerk hooks for the session, a Zustand store for UI state |
| `setIsLoading(false)` after form success + navigation | Keep disabled; use `isNavigating` combined with `isSubmitting` |
| `finally { setIsLoading(false) }` on navigating form | Never - let RHF reset `isSubmitting` |
| `process.env.NEXT_PUBLIC_*` in a component | `src/constants/app.ts` |
| Pure helper at the bottom of a hook/component file | `src/lib/utils.ts` |
| `opengraph-image.*` in a route segment, route group or page folder, a per-page re-export, or a generated `opengraph-image.tsx` | ONE static `src/app/opengraph-image.png` at the app root; pages get it through the page metadata builder and its image constant |
| Domain types in a single catch-all file | One file per domain in `src/types/` |
| An API call in a component body | A function in the segment's `services/` file, called from its hook |
| App-wide constants scattered in hooks | `src/constants/app.ts` |
