# NestJS + Prisma + Testcontainers Template

A minimal NestJS (ESM) starter with Prisma 7 and PostgreSQL, plus integration
tests that spin up a throwaway Postgres container automatically.

No local database is required to run the integration suite — Docker (or
Podman) is.

## Requirements

- Node.js 22+
- [Bun](https://bun.sh) (or npm/pnpm — the lockfile is `bun.lock`)
- Docker or Podman, for the integration tests

## Setup

```bash
bun install                              # installs deps + runs prisma generate
cp .env.example .env                     # set DATABASE_URL
bunx prisma migrate deploy               # create the tables in your dev DB
bun run start:dev
```

Open http://localhost:3000 — you should see `Hello World!`.

## How it works

```
src/
  main.ts                 # bootstrap
  app.module.ts           # root module
  prisma/
    prisma.module.ts      # global-ish module exporting PrismaService
    prisma.service.ts     # PrismaClient + pg driver adapter, disconnects on shutdown
  generated/prisma/       # Prisma client, generated (git-ignored, created on install)
prisma/
  schema.prisma           # models + generator config
  migrations/             # SQL migrations
test/
  setup/global-setup.ts   # starts the Postgres container once per run
  *.integration-spec.ts   # tests that need a real database
  *.e2e-spec.ts           # HTTP tests through supertest
```

Notes:

- The Prisma client is generated into `src/generated/prisma` (ESM, `.js` import
  extensions). It is created by the `postinstall` hook and by `bun run build`.
- `PrismaService` reads `DATABASE_URL` from the environment (loaded with
  `dotenv`) and uses the `@prisma/adapter-pg` driver adapter.
- `prisma.config.ts` holds the CLI configuration instead of `schema.prisma`.

## Testing

Three separate suites, each with its own config:

| Command                  | What it runs                              | Needs DB? |
| ------------------------ | ----------------------------------------- | --------- |
| `bun run test`           | Unit tests (`**/*.spec.ts`)               | no        |
| `bun run test:e2e`       | HTTP tests (`**/*.e2e-spec.ts`)           | no        |
| `bun run test:integration` | DB tests (`test/**/*.integration-spec.ts`) | no*      |

\* The integration suite starts a `postgres:15-alpine` container in
`test/setup/global-setup.ts`, points `DATABASE_URL` at it, and applies
`prisma migrate deploy` before the tests run. The container is stopped when the
run finishes. Tests run serially because they share one database.

`bun run test:cov` for coverage, `bun run test:watch` for watch mode.

## Database changes

1. Edit `prisma/schema.prisma`
2. `bun run db:migrate` — creates a migration and applies it to your dev DB
3. Commit the generated folder under `prisma/migrations/`

The integration suite picks up new migrations automatically on the next run.

## Scripts

```bash
bun run start           # run once
bun run start:dev       # watch mode
bun run build           # prisma generate + nest build
bun run start:prod      # run dist/main
bun run lint            # oxlint (type-aware)
bun run format          # prettier
bun run db:studio       # Prisma Studio
```
