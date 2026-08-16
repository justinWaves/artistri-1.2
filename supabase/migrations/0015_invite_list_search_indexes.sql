-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — invite-list search + sort indexes + summary helpers
-- (0015_invite_list_search_indexes.sql)
--
-- The admin Invite List is being prepared for tens-of-thousands (and
-- eventually millions) of `early_invite_requests` rows. Three
-- bottlenecks become real at scale and are addressed here:
--
--   1. **Substring search.** The list's free-text search runs
--      `ilike '%foo%'` across name / email_normalized / phone. That
--      pattern is **unindexable on a btree** — Postgres always falls
--      back to a sequential scan, so every keystroke costs O(rows).
--
--      `pg_trgm` adds GIN-indexable trigram matching. With a single
--      composite GIN index across the three searchable columns the
--      `.or(name.ilike.*,email.ilike.*,phone.ilike.*)` query in
--      `apps/web/lib/admin/invite-queries.ts → listInviteRequests()`
--      will plan as an index scan even on million-row tables.
--
--      Write cost: GIN indexes are slower to maintain than btree on
--      INSERT. Acceptable here because invites are write-light (one
--      row per /invite form submission, no bulk imports) and admins
--      hit search constantly.
--
--   2. **List ordering.** The canonical sort is
--      `created_at desc, id desc` (id is the tiebreaker so two rows
--      that share a millisecond never swap positions across pages).
--      Migration 0004 created `early_invite_requests_created_at_desc_idx`
--      on `(created_at desc)` alone — that index can't satisfy a
--      tie-broken sort efficiently, and it can't be used for the
--      eventual keyset (cursor) migration either.
--
--   3. **Summary chips.** The previous summary fired 11 separate
--      COUNT(*) round-trips (1 base + 5 statuses + 4 account types +
--      1 unconverted). At a million rows that compounds. We replace
--      it with `admin_get_invite_list_summary()` — a single SQL
--      function that returns all the counts in one query. PostgREST
--      aggregation in `.select('status, count()')` was the simpler
--      candidate but it's disabled by default on Supabase for safety;
--      an RPC is the durable answer.
--
--      Plus `admin_get_invite_list_estimated_total()` reads the
--      planner's row estimate from `pg_class.reltuples` for the
--      "≈12,400" header caption when the table outgrows the
--      exact-count threshold. Constant-time regardless of row count.
--
-- This migration is additive only. The 0004 indexes stay in place
-- (they're still useful for status/account_type filters that don't
-- need the composite order). All `create … if not exists`, safe to
-- re-run.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Extension — pg_trgm ships with Supabase but is not enabled by
-- default in this project. `with schema public` keeps it consistent
-- with the pgcrypto + citext extensions from 0001.
create extension if not exists "pg_trgm" with schema public;

-- 2. GIN trigram index across the three searchable columns. One
-- composite GIN beats three separate single-column GINs for our
-- query because PostgREST's `.or(name.ilike,email.ilike,phone.ilike)`
-- compiles to a single Postgres OR that the planner can route
-- through one index. `coalesce(phone, '')` keeps the index entry
-- present even when phone is null so the OR-branch on phone doesn't
-- skip rows that have name/email matches.
create index if not exists early_invite_requests_search_trgm_idx
  on public.early_invite_requests
  using gin (
    name              gin_trgm_ops,
    email_normalized  gin_trgm_ops,
    (coalesce(phone, '')) gin_trgm_ops
  );

comment on index public.early_invite_requests_search_trgm_idx is
  'GIN trigram index powering the admin Invite List free-text '
  'search (ilike %substring% across name, email_normalized, phone). '
  'Added in 0015; future-proofs the surface for million-row scale.';

-- 3. Composite ordering index — supports the canonical
-- ORDER BY created_at desc, id desc + stable keyset pagination
-- when (and if) the admin surface migrates off offset/limit.
create index if not exists early_invite_requests_created_at_id_desc_idx
  on public.early_invite_requests (created_at desc, id desc);

comment on index public.early_invite_requests_created_at_id_desc_idx is
  'Composite (created_at desc, id desc) ordering index. Powers the '
  'Invite List default ordering with a stable tiebreaker and is the '
  'foundation for future keyset/cursor pagination.';

-- 4. Summary aggregator RPC.
--
-- Previously the admin Invite List header fired 11 separate
-- COUNT(*) round-trips to fill the status pills (1 base + 5
-- statuses + 4 account types + 1 unconverted). That fan-out is
-- fine at hundreds of rows; at millions it becomes the
-- bottleneck for the entire surface.
--
-- This function returns all the counts the header needs in a
-- single query via FILTER aggregates — Postgres scans the table
-- once and the planner pushes the conditional counts down into
-- that scan. At million-row scale this is two orders of
-- magnitude cheaper than the previous N+1 pattern.
--
-- `security definer` runs as the function owner so the RPC keeps
-- working when callers are authenticated admins (RLS still
-- applies via the inner table read, but admins have full SELECT
-- already; this is a defense-in-depth no-op for the current
-- service-role caller). `is_admin()` gates execution so the
-- function is safe to expose to authenticated clients later.
create or replace function public.admin_get_invite_list_summary()
returns table (
  total                bigint,
  unconverted          bigint,
  status_new           bigint,
  status_reviewed      bigint,
  status_invited       bigint,
  status_converted     bigint,
  status_archived      bigint,
  type_collector       bigint,
  type_creator         bigint,
  type_curator         bigint,
  type_venue           bigint
)
language sql
security definer
set search_path = public
stable
as $$
  select
    count(*)::bigint                                                              as total,
    count(*) filter (where converted_at is null)::bigint                          as unconverted,
    count(*) filter (where status = 'new')::bigint                                as status_new,
    count(*) filter (where status = 'reviewed')::bigint                           as status_reviewed,
    count(*) filter (where status = 'invited')::bigint                            as status_invited,
    count(*) filter (where status = 'converted')::bigint                          as status_converted,
    count(*) filter (where status = 'archived')::bigint                           as status_archived,
    count(*) filter (where account_type = 'collector')::bigint                    as type_collector,
    count(*) filter (where account_type = 'creator')::bigint                      as type_creator,
    count(*) filter (where account_type = 'curator')::bigint                      as type_curator,
    count(*) filter (where account_type = 'venue')::bigint                        as type_venue
  from public.early_invite_requests
  where public.is_admin();
$$;

comment on function public.admin_get_invite_list_summary() is
  'Returns aggregate counts for the admin Invite List header in a '
  'single query (one table scan, FILTER aggregates push counts down '
  'into the scan). Replaces the previous 11x COUNT(*) round-trip. '
  'Gated by is_admin(); also security-definer so RLS does not need '
  're-derivation in callers.';

revoke all on function public.admin_get_invite_list_summary() from public;
grant execute on function public.admin_get_invite_list_summary() to authenticated;

-- 5. Estimated total RPC.
--
-- `pg_class.reltuples` is the planner's row estimate, updated by
-- ANALYZE (which autovacuum runs in the background). For a
-- write-light append-mostly table like early_invite_requests it
-- is accurate enough for the "≈12,400 total" header caption.
--
-- The Invite List uses this estimate only when there are no
-- filters and the table has outgrown the exact-count threshold;
-- filtered views still get exact counts. So the estimate's
-- modest staleness is invisible to admins doing real work.
--
-- O(1) regardless of row count — that is the entire point.
create or replace function public.admin_get_invite_list_estimated_total()
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select
    case when public.is_admin()
      then coalesce(
        (select reltuples::bigint
           from pg_class
           where oid = 'public.early_invite_requests'::regclass),
        0::bigint)
      else 0::bigint
    end;
$$;

comment on function public.admin_get_invite_list_estimated_total() is
  'Planner row-count estimate for early_invite_requests (constant '
  'time). Used by the admin Invite List header when the table is '
  'large enough that an exact count would dominate page render.';

revoke all on function public.admin_get_invite_list_estimated_total() from public;
grant execute on function public.admin_get_invite_list_estimated_total() to authenticated;
