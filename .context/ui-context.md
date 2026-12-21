# UI Context

## Theme

Light only. No dark mode. Clean, warm, food-inspired visual language - white page backgrounds, warm off-white surfaces, and an orange accent color for interactive elements.

## Typography

| Role      | Font       | Variable      |
| --------- | ---------- | ------------- |
| UI text   | Inter      | `--font-sans` |
| Code/mono | Geist Mono | `--font-mono` |

## Border Radius

| Context           | Class        |
| ----------------- | ------------ |
| Inline / small UI | `rounded-md` |
| Cards / panels    | `rounded-lg` |
| Modals / overlays | `rounded-xl` |

## Component Library

shadcn/ui on top of Tailwind v4. Components live in `components/ui/`. Use the CLI to add new components rather than writing from scratch.

## Layout Patterns

- Top-level: fixed sidebar (left, 240px) + scrollable main content area
- Sidebar: contains app name at top, nav items in the middle, sign out at the bottom
- Main: full-height scrollable area with a fixed header bar (h-16) containing the sidebar toggle
- Cards: used for individual laoka entries and ingredient lists
- Modals: centered overlay with backdrop blur, used for confirmations and forms

## Icons

Lucide React. Stroke-based icons only. Sizes: h-4 w-4 for inline, h-5 w-5 for buttons.
