# claribrick-starter-nextjs

Claribrick starter template: **Next.js full-stack + PostgreSQL**. A
production-shaped base — sign-in, sessions, roles, health check, structured
errors and logs, design tokens, CI and a staging deploy workflow — for a
project the Claribrick platform generates from it, or for standing this
template up on its own.

## Stack

Next.js 15 (App Router) · TypeScript · Node 22 · PostgreSQL · Prisma ·
Argon2id · pino · Vitest.

## Run it in under 10 minutes

Requirements: Docker and Docker Compose.

```bash
git clone https://github.com/Sofycod-Sp-z-o-o/claribrick-starter-nextjs.git
cd claribrick-starter-nextjs
make run
```

This brings up PostgreSQL, applies every migration, and starts the app at
<http://localhost:3000>. The database starts empty: create the one admin
account with

```bash
make seed
```

which prints a generated password once — it is never written to the
repository or to any log. Sign in at <http://localhost:3000/login> with that
email and password.

Stop everything with `make stop` (the database volume is kept, so the next
`make run` keeps your data).

## Local development without Docker

```bash
npm install
cp .env.example .env.local      # edit DATABASE_URL to point at your own Postgres
npm run db:migrate:dev
npm run db:seed
npm run dev
```

## Commands

| Command       | Purpose                                         |
| ------------- | ----------------------------------------------- |
| `make run`    | One-command run: app + PostgreSQL + migrations. |
| `make test`   | Lint, typecheck, and the test suite.            |
| `make lint`   | ESLint.                                         |
| `make format` | Prettier (writes in place).                     |
| `make seed`   | Create the one admin account.                   |

Tests run against a real PostgreSQL (see `docker-compose.yml`):

```bash
docker compose up -d postgres
DATABASE_URL=postgresql://app:app@localhost:5432/app?schema=public npm run db:migrate:deploy
DATABASE_URL=postgresql://app:app@localhost:5432/app?schema=public npm test
```

The CI workflow (`.github/workflows/ci.yml`) does exactly this, then also
builds the Docker image, brings the whole stack up with
`docker compose up`, and checks the running service against the API
contract.

## API

Every endpoint is documented in `docs/api-contract.yaml` (OpenAPI 3), also
served at `GET /api/docs` outside production:

- `GET /api/health` — `{ status, version, database, migration }`.
- `POST /api/auth/login` — `{ email, password }` → sets the session cookie.
- `POST /api/auth/logout` — clears the session cookie.
- `GET /api/auth/session` — the signed-in user, or 401.

Errors are `application/problem+json`: `{ type, title, status, code, detail }`.

## Roles

Two roles, `admin` and `user`, on `User.role`. `lib/authorize.ts
requireRole([...])` is the one place a route checks it; see
`app/api/admin/ping/route.ts` for the pattern (401 with no session, 403 with
the wrong role).

## Design tokens

`styles/tokens.css` holds Material Design 3 custom properties
(`--md-sys-color-*`, `--md-sys-typescale-*`, `--md-sys-shape-*`) for light
and dark. UI code reads only these variables — never a hard-coded color or
size. A project generated from this template on the Claribrick platform
replaces this one file with its own tokens.

## Deployment

`.github/workflows/deploy-staging.yml` publishes the image to Google Cloud
Run (staging) using Workload Identity Federation — no stored service-account
key. Required repository configuration:

- **Variables**: `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT`
  (required), `GCP_PROJECT_ID` and `GCP_REGION` (defaults for the workflow
  inputs `project_id` and `region`; the region falls back to `europe-west1`),
  and optionally `GCP_SERVICE_NAME` and `GCP_DATABASE_URL_SECRET`.
- **Secrets**: none stored in GitHub — the workflow authenticates via OIDC
  and reads `DATABASE_URL` and any other runtime secret from Google Secret
  Manager at deploy time; nothing is printed to the workflow log.

The workflow runs only when you start it (_Actions → Deploy to Cloud Run
(staging) → Run workflow_); both inputs are optional. Nothing in it names the
template: the service is `GCP_SERVICE_NAME`, or `<repository name>-staging`
when that variable is not set; the image is named after the repository; the
database URL is read from the Secret Manager secret `GCP_DATABASE_URL_SECRET`,
or `<repository name>-database-url`. A project created from the template
therefore deploys into its own service.

The workflow applies pending migrations against the target database and only
switches traffic to the new revision once they succeed; a failed migration
stops the deploy and the previous revision keeps serving.

**Rollback**: `gcloud run services update-traffic <service> --region
<region> --to-revisions <previous-revision>=100` points all traffic back at
the last good revision. List candidates with `gcloud run revisions list
--service <service> --region <region>`.

## What this template does not include

Payments, email delivery, file storage, and multi-tenant data model are out
of scope for the starter; add them as the project needs them.

## License

MIT — see `LICENSE`. Copyright (c) 2026 SOFYCOD Sp. z o.o.
