# Supabase

This directory holds Artistrí's Postgres schema and seed data. It is the source of truth for the database.

```
supabase/
  migrations/
    0001_initial_schema.sql   ← creates all tables, enums, RLS policies, triggers
  seed.sql                    ← demo content (creators, works, collections)
```

## Local setup (recommended)

```bash
# 1. Install the Supabase CLI
brew install supabase/tap/supabase

# 2. Boot a local stack (Postgres + Auth + Studio + storage)
supabase start

# 3. Apply the migration
supabase db reset

# 4. Seed demo content
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/seed.sql
```

After `supabase start`, the CLI prints a list of URLs and keys. Copy them into `apps/web/.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from supabase status>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
```

## Cloud (production / staging)

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the migration: `supabase db push`.
3. (Optional) Apply seed: `psql "$DATABASE_URL" -f supabase/seed.sql`.
4. Set `INITIAL_ADMIN_EMAIL` (Postgres parameter `artistri.initial_admin_email`) so the first auth user with that email is auto-promoted to `super_admin`:

   ```sql
   alter database postgres set artistri.initial_admin_email = 'you@example.com';
   ```

## Generate types

After the schema is in place, regenerate the typed client:

```bash
pnpm dlx supabase gen types typescript --project-id "$SUPABASE_PROJECT_ID" --schema public \
  > packages/db/src/database.types.ts
```

## Row Level Security

Every table is RLS-enabled. The high-level shape:

| Surface          | Anonymous   | Buyer (auth) | Creator                | Admin       |
| ---------------- | ----------- | ------------ | ---------------------- | ----------- |
| Published works  | read        | read         | read                   | read/write  |
| Draft works      | hidden      | hidden       | read/write own         | read/write  |
| Public creators  | read        | read         | read                   | read/write  |
| Purchases        | hidden      | read own     | read for their works   | read/write  |
| Entitlements     | hidden      | read own     | hidden                 | read/write  |
| Collections      | published   | published    | published              | read/write  |
| audit_logs       | hidden      | hidden       | hidden                 | read        |

Mutations to `purchases`, `entitlements`, and `audit_logs` are made by the server (service role) inside route handlers (`/api/stripe/webhook`, etc.). Direct client mutations are denied by policy.

See `docs/DATA_MODEL.md` for the full lifecycle.
