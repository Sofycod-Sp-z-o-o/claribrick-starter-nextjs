# CLAUDE.md

## Stack

Next.js 15 (App Router), TypeScript, Node 22, npm. PostgreSQL via Prisma
(Prisma Migrate for schema changes). Argon2id password hashing
(`@node-rs/argon2`). Server-side sessions in the `sessions` table, cookie
based. JSON logging via pino. Vitest for tests, ESLint + Prettier for style.

## Structure

- `app/` — Next.js App Router. Pages under `app/<route>/page.tsx`; backend
  endpoints under `app/api/**/route.ts`.
- `lib/` — framework-free application code: env validation (`env.ts`),
  Prisma client (`prisma.ts`), sessions (`session.ts`), password hashing
  (`password.ts`), the `application/problem+json` error builder
  (`problem.ts`), the rate limiter (`rateLimit.ts`), the role guard
  (`authorize.ts`), the health report (`health.ts`), logging
  (`logger.ts`, `requestLog.ts`).
- `components/` — shared UI (shell, nav, empty state, theme switch).
- `prisma/` — `schema.prisma`, `migrations/`, `seed.ts`.
- `styles/tokens.css` — Material Design 3 CSS custom properties. The ONLY
  place colors, type sizes, and shape values are allowed to live; never
  hard-code a color or size elsewhere. A platform-generated project
  replaces this one file with its own tokens — the variable names stay.
- `docs/` — `api-contract.yaml` (OpenAPI 3, served at `GET /api/docs` outside
  production), `prd.md` and `infrastructure.md` (stubs the platform fills in).
- `tests/` — Vitest, run against a real PostgreSQL (see `docker-compose.yml`).

## Conventions

- **Naming**: files and folders `camelCase`/`kebab-case` as Next.js
  requires; exported functions and React components `PascalCase`/`camelCase`
  as usual; route handlers export `GET`/`POST`/etc. named exactly that.
- **Layers**: a route handler (`app/api/**/route.ts`) parses and validates
  the request, calls into `lib/`, and returns a `Response`. Business logic,
  the Prisma client, and anything that touches the database lives in `lib/`,
  never inline in a route file or a page.
- **Error handling**: every error response is `application/problem+json`
  (`lib/problem.ts`); never a bare `{ error: "..." }` body. A route never
  leaks a stack trace or a raw database error message to the client; log it
  instead (`lib/logger.ts`, via `withRequestLog`).
- **Logging**: JSON only, through `lib/logger.ts`. Every route is wrapped in
  `withRequestLog` so every request gets one id, one start line, one end
  line. Never log a password, a password hash, a session id, or a cookie
  value.
- **Migrations**: schema changes go through Prisma Migrate
  (`npx prisma migrate dev --name <change>` locally, which also updates
  `prisma/schema.prisma`'s generated client); never hand-edit a file under
  `prisma/migrations/`. Deploy with `npm run db:migrate:deploy`
  (`prisma migrate deploy`), which only applies what is not yet applied and
  never prompts.
- **Design tokens**: UI code reads `var(--md-sys-color-*)`,
  `var(--md-sys-typescale-*)`, `var(--md-sys-shape-*)` from
  `styles/tokens.css` only.

## Commands

| Command                     | What it does                                                        |
| --------------------------- | ------------------------------------------------------------------- |
| `make run`                  | `docker compose up --build`: PostgreSQL, migrations, and the app.   |
| `make test`                 | Lint, typecheck, then the test suite.                               |
| `make lint`                 | ESLint only.                                                        |
| `make format`               | Prettier, writing in place.                                         |
| `make seed`                 | Creates one admin account; prints its password once.                |
| `npm run dev`               | Local dev server (needs `DATABASE_URL` set, e.g. via `.env.local`). |
| `npm run build`             | Production build (`output: "standalone"`).                          |
| `npm run db:migrate:dev`    | Create and apply a migration from schema changes, locally.          |
| `npm run db:migrate:deploy` | Apply pending migrations (CI/production).                           |

See `README.md` for the full local setup and `docs/api-contract.yaml` for the
exact request/response shapes of every endpoint.
