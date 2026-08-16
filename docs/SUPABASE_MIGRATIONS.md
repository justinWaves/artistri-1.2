# Supabase migrations — runbook (Artistrí)

Use this when you've added a new SQL migration under `supabase/migrations/` and need to get it onto the cloud Supabase project, or when a server route is failing with `PGRST205 "Could not find the table … in the schema cache"`.

> If you only need to know **what** the schema looks like, see [`DATA_MODEL.md`](./DATA_MODEL.md). This file is the **how**: how to push, how to verify, and how to get unstuck.

---

## Mental model — what's actually happening

Artistrí uses Supabase, which is three things stacked on top of each other:

1. **Postgres** — the real database. SQL lives here. Migrations under `supabase/migrations/*.sql` mutate this.
2. **PostgREST** — the auto-generated REST API in front of Postgres that `@supabase/supabase-js` actually talks to. PostgREST keeps a **schema cache** in memory so it can answer requests fast.
3. **Supabase Studio + Auth + Storage** — the UI + extras around (1) and (2).

When you add a new table, three things must happen before your app works:

| Step | What changes | Who does it |
| --- | --- | --- |
| 1. SQL applied | Postgres has the table | `supabase db push` |
| 2. PostgREST cache rebuilt | The REST layer knows the table exists | Supabase tries to do this automatically; sometimes it doesn't |
| 3. App restarted (only for type-checked queries) | TS sees the new types | `pnpm dev` restart, or a redeploy |

**Most of the pain in this project so far has been step 2 silently lagging behind step 1.** That's the `PGRST205` error.

---

## One-time setup (per developer)

You only do this once per machine.

```bash
# 1. Authenticate the Supabase CLI with your account
supabase login

# 2. Link the local repo to the cloud project
#    (run from the workspace root)
supabase link --project-ref <PROJECT_REF>
```

`PROJECT_REF` is the subdomain from `NEXT_PUBLIC_SUPABASE_URL` in `apps/web/.env.local`. For example, if the URL is `https://<your-project-ref>.supabase.co`, the ref is `<your-project-ref>`. (Do not commit the real project ref here — read it from your local `.env.local`.)

After this, `supabase db push`, `supabase db query --linked`, and `supabase migration list` all know which project to talk to.

---

## The normal flow — adding a migration

```bash
# 1. Create a new numbered migration file
#    Pattern: NNNN_short_description.sql, four-digit zero-padded.
touch supabase/migrations/0005_my_new_table.sql

# 2. Write your SQL — table, indexes, RLS, triggers.
#    See existing files for the house style:
#    - 0001_initial_schema.sql       (full pattern)
#    - 0004_early_invite_requests.sql (most recent — RLS + admin policies)

# 3. Push it
supabase db push

# 4. Force the API layer to refresh (see "The PGRST205 trap" below)
supabase db query --linked "notify pgrst, 'reload schema';"

# 5. Update the TypeScript types so the app compiles
#    Edit packages/db/src/database.types.ts to add the new table + enums.
#    (We hand-maintain this file — see DATA_MODEL.md for why.)

# 6. Restart `pnpm dev` so Next.js picks up the type changes
```

That's it for 90% of cases.

---

## The PGRST205 trap (read this if nothing else)

**Symptom:** Your migration applied cleanly, you can see the table in Supabase Studio, but every server-side query still throws:

```
Could not find the table 'public.your_new_table' in the schema cache
code: 'PGRST205'
```

**Cause:** PostgREST (the REST API in front of Postgres) keeps an in-memory cache of what tables and columns exist. Supabase tries to refresh this cache automatically when DDL runs, but the auto-refresh is best-effort and sometimes misses, especially right after a fresh `supabase db push`.

**Fix — pick one:**

**Option A — CLI (recommended, scriptable):**

```bash
supabase db query --linked "notify pgrst, 'reload schema';"
```

The `pgrst` channel is what PostgREST listens on. Sending the notify rebuilds the cache within ~1 second. No data is touched.

**Option B — Dashboard:**

Go to your project at `https://supabase.com/dashboard/project/<PROJECT_REF>/api` → click **Reload schema cache**.

**Option C — SQL editor:**

In the Supabase Studio SQL editor, run:

```sql
NOTIFY pgrst, 'reload schema';
```

After any of these, refresh the page in your app. The next request will succeed.

> **Rule of thumb:** any time `supabase db push` adds or removes a table/column/enum, run the notify command before celebrating.

---

## When `supabase db push` complains about migration history

If the cloud project was bootstrapped before you started using the CLI, `db push` may refuse to push because the local migration files don't match what's already in the cloud's `supabase_migrations.schema_migrations` table.

**Symptom:**

```
Remote database is up to date.
```

…even though your new migration clearly isn't applied. Or:

```
ERROR: migration history does not match local files
```

**Fix:** Tell the CLI which migrations are already applied in the cloud, without re-running them:

```bash
# Mark older migrations as already applied (idempotent, safe)
supabase migration repair --status applied 0001 0002 0003

# Now push — only the new ones run
supabase db push
```

This is exactly what we did for migrations `0001` through `0003`, which were applied manually before we adopted the CLI workflow. Migration `0004` was the first one pushed via `supabase db push`.

---

## Verifying a migration actually landed

Before assuming the cache is the problem, confirm the table is real:

```bash
supabase db query --linked \
  "select count(*) as rows,
          (select count(*) from information_schema.tables
           where table_schema='public' and table_name='your_new_table') as exists
   from public.your_new_table;"
```

- `exists = 1` → table is in Postgres. If your app still 404s, it's the PGRST205 trap. Run the notify.
- `exists = 0` → migration didn't actually run. Check `supabase migration list` and re-push.

You can also check applied migrations directly:

```bash
supabase migration list
```

Look at the `Remote` column to see what the cloud actually has.

---

## Updating `database.types.ts` after a migration

`packages/db/src/database.types.ts` is the TypeScript shape of the database that the app's queries are checked against. We **hand-maintain** it (we don't run `supabase gen types` against the cloud) so that local and cloud schemas can drift intentionally during development without breaking typecheck.

After a new migration, add:

- An entry under `Database['public']['Tables']` with `Row`, `Insert`, `Update` shapes.
- Any new enums under `Database['public']['Enums']`.

If you skip this step, the table will work at runtime but `pnpm -w typecheck` will fail because `.from('your_new_table')` won't typecheck.

---

## Production deploys

Supabase migrations and Vercel deploys are **independent pipelines**:

- `supabase db push` updates the cloud database directly. There is no GitHub Action for this — you run it from your machine.
- Vercel rebuilds `apps/web` on `main` via the workflow described in [`DEPLOYMENT.md`](./DEPLOYMENT.md) and [`VERCEL_DEPLOY_RUNBOOK.md`](./VERCEL_DEPLOY_RUNBOOK.md).

**Order of operations for any change that touches both schema and app code:**

1. Push the migration: `supabase db push`
2. Run the schema reload: `supabase db query --linked "notify pgrst, 'reload schema';"`
3. Verify: hit the relevant page on the cloud database from local dev (`pnpm dev:web` against the cloud `NEXT_PUBLIC_SUPABASE_URL`).
4. Push the app code to `main` and let the Vercel workflow ship.

If you ship the app first, requests will start hitting cloud Postgres looking for tables that don't exist yet — same `PGRST205`, just in production logs.

---

## House conventions for migration files

From the existing files (`0001`–`0004`):

- **Filename:** `NNNN_snake_case_description.sql`, zero-padded to four digits, monotonically increasing.
- **One concern per migration.** Don't combine "add table" + "add unrelated trigger" in one file.
- **Always enable RLS** on new tables, even if the only policy is "deny all and rely on service role." Public schema with no RLS is a footgun.
- **Use `if not exists` / `or replace`** wherever idempotent — makes re-running on a wiped local DB safe.
- **Comment the why, not the what**, especially for triggers and RLS policies.
- **Index `created_at desc`** by default if the table is going to be paginated in admin.

See `0004_early_invite_requests.sql` for the most recent example that follows all of these.

---

## Quick reference

| Task | Command |
| --- | --- |
| Authenticate the CLI | `supabase login` |
| Link this repo to a cloud project | `supabase link --project-ref <REF>` |
| Push pending migrations | `supabase db push` |
| Force PostgREST schema reload | `supabase db query --linked "notify pgrst, 'reload schema';"` |
| Run arbitrary SQL against the cloud | `supabase db query --linked "<sql>"` |
| List remote migration state | `supabase migration list` |
| Mark older migrations as applied | `supabase migration repair --status applied <id> [<id>...]` |
| Reset local Supabase to migrations | `supabase db reset` |
