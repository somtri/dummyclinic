# DummyClinic Free Deployment Checklist

## Stack Choices (Free)

- Hosting: Vercel Hobby
- Database: Neon Free Postgres (or Supabase Free)
- Dedicated schema/project for DummyClinic only

## Steps

1. Create GitHub repo `dummyclinic`.
2. Push this folder as repo root.
3. Provision Neon free DB.
4. Apply `sql/schema.sql` and starter rows in `sql/seed.sql`.
5. Create Vercel project and connect env vars:
   - `DATABASE_URL`
   - `ADMIN_RESET_TOKEN`
   - `NEXT_PUBLIC_SITE_NAME=DummyClinic`
6. Verify production:
   - `/api/health`
   - `/api/admin/reset` (token)
   - `/api/admin/verify` (token)

## Free-Tier Result

- Isolated appointment benchmark website
- Independent reset/verify state controls
- Reproducible seeded scheduling scenarios
