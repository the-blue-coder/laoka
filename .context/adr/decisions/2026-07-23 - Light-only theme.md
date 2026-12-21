---
type: decision
status: accepted
date: 2026-07-23
tags: [frontend, ui, theme]
supersedes:
affects:
---

## Context

The app has a warm, food-inspired UI. A dark mode toggle is a common default in UI boilerplates, but it adds a second visual system to design and maintain.

## Decision

Ship light-only theme. No dark mode toggle, no dark color tokens.

## Why not something else

- **Light + dark mode**: doubles the design surface (color tokens, contrast checks, per-component dark variants) for a warm/food aesthetic that does not translate naturally to dark backgrounds. Rejected.

## Consequences

- Positive: smaller design system, fewer states to test and maintain.
- Negative / risk: no dark mode for users who prefer it - acceptable for this app's small, known user base.
