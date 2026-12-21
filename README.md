# Laoka

A personal daily meal planner for tracking the laoka (side dishes served alongside rice) that a couple will eat each day. Up to 6 ingredients per dish.

## Stack

- **Backend**: Symfony 7, API Platform 3, PostgreSQL, Redis, Symfony Messenger, AWS SES
- **Frontend**: Next.js 16, Clerk, next-intl, TanStack Query v5, Zustand, React Hook Form + Zod, Tailwind v4, shadcn/ui
- **Infra**: Docker (backend + frontend), nginx + certbot, GitHub Actions

## What's included

### Auth
- Clerk: email + password - configured in the Clerk dashboard
- Webhook sync (user.created / user.updated / user.deleted) → Symfony User entity
- JWT guard on Symfony side (JWKS from Clerk)

### Frontend
- Auth pages: login, register (Clerk hosted UI via `<SignIn />` / `<SignUp />`)
- Dashboard layout with sidebar and active nav detection
- `useUIStore` (Zustand) - auth state handled by Clerk hooks
- `src/middleware.ts` - Clerk auth guard + next-intl i18n routing
- next-intl i18n: `[locale]` App Router segment, `en` + `fr` locales
- Homepage with hero and feature cards

### Backend
- JWT firewall + user provider
- API Platform resources with UUID PKs
- Doctrine ORM with lifecycle callbacks (createdAt / updatedAt)
- Symfony Messenger + Redis for async jobs

### Conventions
- Coding conventions in `.context/coding-conventions/` (global, frontend, backend)
- State management patterns (TanStack Query, Zustand, RHF + Zod)
- API contract rules (API Platform, hydra, UUIDs)
- Error handling standards
- Form patterns (loading states, edit spinners, navigation guards)
- UI patterns (DeleteModal, pending rows)

### Infrastructure
- Docker split setup: `docker-compose.yml` (root, local) + `docker-compose.prod.yml` (root, prod overrides) - backend + frontend
- `infra/deploy.sh` + `infra/first-deploy.sh`
- nginx configs + certbot setup script
- GitHub Actions: `ci.yml` (PHPUnit + typecheck + Jest) + `deploy.yml` (SSH deploy on push to main)
- Dependabot (npm, composer, actions)

## Local development

### Prerequisites

- Docker Desktop

### Start all services

```bash
docker compose up -d    # postgres + redis + backend + frontend
# Backend API at http://localhost:8000
# Frontend at http://localhost:3000
```

### Frontend env override (optional)

```bash
cp frontend/.env frontend/.env.local    # override values for local dev
```

## AI Development

This project uses **Spec-Driven Development (SDD)**. Context and conventions live in `.context/` - start there.

### Two paths

**Quick fixes** (bugs, typos, small corrections - ≤ 3 files, no new feature): write code directly, no pipeline needed.

**Features**: follow the pipeline:

```
/spec → /dev → /review-spec-implementation
```

| Command | What it does |
| --- | --- |
| `/spec` | Clarifies requirements, writes a spec in `.context/feature-specs/` |
| `/dev` | Implements a spec, checks off acceptance criteria |
| `/review-spec-implementation` | Verifies every criterion against the code, marks the spec done |

## Built with

[Claude Code CLI](https://claude.ai/code)
