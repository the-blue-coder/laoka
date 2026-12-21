---
type: decision
status: accepted
date: 2026-07-23
tags: [backend, infra, real-time]
supersedes:
affects:
---

## Context

The boilerplate this project started from ships a Mercure hub for real-time push (SSE). This app is used by a couple to track daily ingredient choices - a low-frequency, low-concurrency use case.

## Decision

Remove Mercure. No real-time push; the frontend fetches on load/action instead.

## Why not something else

- **Keep Mercure wired but unused**: extra infra (hub, JWT generation, `useMercure` hook) to maintain and reason about for a feature nobody needs here. Rejected.

## Consequences

- Positive: smaller infra surface, one less moving part in deploy and `docker-compose`.
- Negative / risk: if a future feature needs live updates between the two users, Mercure (or an alternative) has to be reintroduced.
