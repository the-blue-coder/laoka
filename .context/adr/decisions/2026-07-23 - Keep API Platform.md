---
type: decision
status: accepted
date: 2026-07-23
tags: [backend, architecture, api]
supersedes:
affects:
---

## Context

The Symfony boilerplate ships API Platform out of the box. For a small app, a hand-rolled set of controllers is also a viable, simpler-looking option.

## Decision

Keep API Platform. Use it for the REST endpoints the frontend consumes.

## Why not something else

- **Hand-rolled controllers only**: would mean re-implementing serialization, filtering, and pagination that API Platform already provides for free, for no real gain at this scale. Rejected.

## Consequences

- Positive: consistent REST conventions, built-in pagination/filtering/serialization groups across resources.
- Negative / risk: adds API Platform's own configuration surface (resource attributes, operations) that contributors need to learn.
