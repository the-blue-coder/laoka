# Infrastructure & Deployment

## Overview

- **Server**: Contabo VPS, Ubuntu
- **Web server**: nginx + certbot (SSL)
- **Backend**: Docker (PHP-FPM + nginx) - `b.laoka.madainsight.com` on port 8004
- **Frontend**: Docker (Next.js standalone) - `laoka.madainsight.com` on port 3008
- **Deploy path**: `/home/www/laoka`

## Docker

- `docker-compose.yml` (root) - **local only** - postgres + redis + backend (PHP-FPM + nginx) + frontend (Next.js dev).
- `docker-compose.prod.yml` (root) - **prod only** - production overrides (env, volumes, restart policies).
- Backend API exposed on **port 8000** locally (http://localhost:8000).
- Frontend dev server on **port 3000** locally (http://localhost:3000).
- `vendor/` **must** be in `backend/.dockerignore` - never copy Composer dependencies into the build context.
- Two Dockerfiles: `backend/Dockerfile` (multi-stage PHP) and `frontend/Dockerfile` (multi-stage Node.js standalone).

**NEXT_PUBLIC_* vars**: baked at **build time** by `next build` (loaded from `frontend/.env`, committed with prod values). `.env.Local` is excluded from the Docker build context via `.dockerignore` to prevent dev values from leaking into prod builds. Other env vars (`CLERK_SECRET_KEY`, etc.) are read at **runtime** via `env_file` in `docker-compose.prod.yml`.

**Local dev:**

```bash
docker compose up    # postgres + redis + backend + frontend
# Backend API at http://localhost:8000
# Frontend at http://localhost:3000
```

**Production** - `infra/deploy.sh` uses both compose files:

```bash
docker compose --env-file ./backend/.env -f docker-compose.yml -f docker-compose.prod.yml
```

> Compose does NOT read a service's `env_file` for `${VAR}` interpolation in the YAML. The `--env-file ./backend/.env` flag provides those values at the Compose level.

## Env Variables

- `.env` files are **committed** and hold production values.
- `.env.Local` files are **gitignored** and override values for local dev.
- Backend env vars must be declared in **both** `backend/.env` AND `docker-compose.prod.yml`'s `environment:` section (as `${VAR}`).
- After adding a new backend env var -> recreate: `docker compose up -d --force-recreate backend`.
- `.env.example` must always be up to date.

## Nginx

- Configs named after the domain:
  - `infra/nginx/laoka.madainsight.com` - frontend
  - `infra/nginx/b.laoka.madainsight.com` - backend
- Setup script: `infra/nginx/setup.sh` - installs config + runs certbot.

## Deploy Scripts

- `infra/deploy.sh` - triggered via GitHub Actions on push to `main`. Build-first strategy: builds new images while current containers keep serving (zero downtime), then `up -d` recreates only changed services.
- `infra/first-deploy.sh` - run **once** on the server to set up the environment (clone repo if not already present, `docker compose up --build`); the git clone must be conditional: `[ ! -d ".git" ] && git clone ...`.

## PM2 Cutover (one-time, manual)

Before the first Docker deploy, the PM2 frontend process must be stopped to free port 3008:

```bash
pm2 delete laoka-frontend && pm2 save
```

> The first push runs the OLD `deploy.sh` (still on the server), which fails after `git pull` because `backend/docker-compose.yml` no longer exists. Re-run the deploy manually: `cd /home/www/laoka && bash infra/deploy.sh`. Subsequent pushes work normally.

## GitHub Actions

- **Secrets**: `CONTABO_HOST`, `CONTABO_USER`, `CONTABO_SSH_PRIVATE_KEY`.
- **Naming convention**: workflow name is `Deploy to Contabo` - never `Deploy on Contabo`. Applies to `name:` (top-level), `jobs.<job>.name:`, and `steps.- name:`.

## Known Gotchas

### Nginx + Certbot - proxy headers stripped on renewal

The certbot renewal config uses `installer = nginx`, which rewrites the `location /` block on every `certbot renew` and strips all `proxy_set_header` directives.

Consequence: `X-Forwarded-For` missing -> `$request->getClientIp()` returns the Docker bridge IP (e.g. `172.26.0.1`).

**Always do both on every project:**

1. The backend nginx `location /` block must contain:

   ```nginx
   proxy_http_version 1.1;
   proxy_set_header Host $host;
   proxy_set_header X-Real-IP $remote_addr;
   proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
   proxy_set_header X-Forwarded-Proto $scheme;
   client_max_body_size 20M;
   ```

2. Create `/etc/letsencrypt/renewal-hooks/deploy/restore-nginx-proxy-headers.sh` that re-applies these headers if missing, then reloads nginx.

## Test Commands (reference only - do not run automatically)

**Backend:**

```bash
docker compose --env-file ./backend/.env -f docker-compose.yml -f docker-compose.prod.yml \
  exec -T -e APP_ENV=test -e APP_SECRET=test-secret backend \
  php bin/phpunit tests/Unit --no-coverage
```

**Frontend** (from `frontend/`):

```bash
pnpm lint
pnpm test --ci --passWithNoTests
```
