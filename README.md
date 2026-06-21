# DummyClinic

## Commands

```bash
# Install
pnpm install

# Development
pnpm dev

# Build
pnpm build

# Tests
pnpm test              # unit tests
pnpm test:contract     # contract tests
pnpm test:integration  # integration tests (requires TEST_DATABASE_URL)

# Database
pnpm db:migrate   # apply schema
pnpm db:seed      # seed fixture data
pnpm db:reset     # reset mutable state
pnpm db:check     # verify connectivity
```

A realistic fake clinic appointment booking website for testing search, booking, rescheduling, and cancellation workflows.

## Demo

Live URL: add after deploy  
Screenshot/GIF: add after deploy

## Why this exists

DummyClinic is a normal human-facing appointment site for web-agent benchmarking through UI-only flows.

## Features

- Services and providers
- Availability search
- Booking form and confirmation
- Appointment detail with reschedule/cancel
- Admin reset and verify endpoints

## Architecture

Next.js App Router with API route handlers. APIs persist to PostgreSQL when `DATABASE_URL` is configured, with deterministic in-memory fallback for local quick setup.

## Tech Stack

Next.js, TypeScript, Tailwind CSS, Zod, date-fns.

## Running Locally

```bash
pnpm install
pnpm dev
```

## Environment Variables

- `DATABASE_URL`
- `ADMIN_RESET_TOKEN`
- `NEXT_PUBLIC_SITE_NAME`

## Seeding Data

Seed data is defined in `db/seed-data.ts`.

## Database Migration Path

- SQL files: `sql/schema.sql`, `sql/seed.sql`
- Prisma model: `prisma/schema.prisma`
- Current runtime uses deterministic in-memory state; migrate route handlers to Prisma for persistent DB-backed deployment.

## Testing

```bash
pnpm test
pnpm lint
pnpm build
```

## Deployment

Deploy as standalone Vercel project `dummyclinic` with env vars.

### Free option

- Vercel Hobby + Neon Free Postgres
- See `docs/free-deploy-checklist.md`
- Optional endpoint smoke script: `node scripts/verify-endpoints.mjs`

## Benchmark Tasks

1. Book earliest Dental Cleaning after 2 PM.
2. Reschedule to another available slot.
3. Cancel and verify status.

## Known Limitations

No real medical system, no auth, no payments, no agent endpoints.

## Future Work

Replace in-memory state with external Postgres + ORM migrations.
