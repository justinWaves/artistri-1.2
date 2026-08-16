# Admin invite-list pagination: Next navigates to `?page=2` but shows no rows (local)

Labels: bug

## Summary

In `/admin/invite-list`, the **Next** pagination button is enabled and
navigates the URL to `?page=2`, but the table shows **no contacts** on page 2
(and the UI otherwise appears unchanged). Reproduced locally; may be
environment-related (see hypotheses).

This was hit during creator-pipeline QA. Partial hardening has already landed
(see below), but the underlying issue still reproduces on the reporter's local
environment, so filing to finish later rather than burn more interactive time.

## Symptom

- Load `/admin/invite-list` → page 1 renders the invite list.
- Click **Next** → URL becomes `?page=2` (client navigation fires correctly).
- Page 2 renders **empty** — no contact rows.
- Hard-refreshing on `?page=2` also shows no rows.

## What's already been done (hardening, not a confirmed fix)

Two layers were added to stop the "walk off the end into an empty page"
behavior:

1. **Server** — `apps/web/lib/admin/invite-queries.ts` (`listInviteRequests`):
   when a page returns *fewer rows than `pageSize`* (`hitEnd`), the true total
   is pinned to `from + rows.length` exactly, and `isEstimate` is cleared.
   Corrects both `pageCount` and the "of ≈N" caption instead of trusting the
   planner estimate.
2. **Client** —
   `apps/web/app/(admin)/admin/invite-list/invite-list-pagination.tsx`:
   `nextDisabled = page >= pageCount || rowsOnPage < pageSize` — Next disabled
   on a short page regardless of the count.

**These passed `pnpm typecheck` + lint but did NOT resolve the symptom on the
reporter's local env**, which is why this issue exists.

## Root-cause analysis so far

`pageCount` (which gates Next) is derived from a **total** that, in the default
unfiltered view, comes from a planner *estimate*
(`admin_get_invite_list_estimated_total()` → `pg_class.reltuples`, migration
0015). Two ways this inflates `pageCount`:

- `pg_class.reltuples` is only as fresh as the last `ANALYZE`/`VACUUM`. After
  bulk test inserts/deletes it can report a stale whole-table figure (e.g.
  ~15,000) while the live filtered view holds a handful of rows.
- The estimate counts the **whole table**, but the default view filters to
  *unconverted, non-archived* leads — so it structurally overcounts.

`useEstimate` only triggers when `estimatedTotal > EXACT_COUNT_THRESHOLD`
(10,000). For the reported symptom (Next enabled AND page 2 empty) to occur
with *exact* counting is impossible — PostgREST's exact `count` cannot exceed
the rows that exist. So either the estimate path is active (implying reltuples
> 10k, likely stale), OR the count/query is returning something unexpected on
this environment.

## Open hypotheses to check (in order)

1. **Environment variables / Supabase client.** Reporter suspects env vars.
   Verify `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set for the local run, and that
   `getSupabaseServiceRole()` points at the same DB the admin is viewing. A
   misconfigured/mismatched service-role client could return an empty/different
   result set for page 2.
2. **Stale `pg_class.reltuples`.** Run `ANALYZE public.early_invite_requests;`
   and re-check. Confirm actual row counts:
   - `select count(*) from early_invite_requests;`
   - `select count(*) from early_invite_requests where converted_at is null and status <> 'archived';`
3. **Did the hardening actually load?** Confirm the dev server picked up the
   edits (hot reload / restart), and that `list.rows.length` on page 1 is
   `< pageSize` (which should now disable Next). If Next is still enabled, log
   `pageCount`, `total`, `rows.length`, `page`, `pageSize` from
   `listInviteRequests`.
4. **Data reality.** If there genuinely are 26+ unconverted/non-archived leads
   and page 2 is still empty, that is a real fetch bug in the `.range(from, to)`
   / count path — instrument and trace.

## Repro / investigation steps

1. Sign in as admin, open `/admin/invite-list`.
2. Note the footer: `Showing 1–N of {≈}T`. Record N and T (and whether `≈` is
   present).
3. Click Next; record whether the footer counter advances and whether emails
   differ.
4. Cross-check against the SQL counts in hypothesis #2.

## Relevant files

- `apps/web/lib/admin/invite-queries.ts` — `listInviteRequests`,
  `getInviteListEstimatedTotal`, `EXACT_COUNT_THRESHOLD`
- `apps/web/app/(admin)/admin/invite-list/invite-list-pagination.tsx`
- `apps/web/app/(admin)/admin/invite-list/page.tsx`
- `supabase/migrations/0015_invite_list_search_indexes.sql` — estimate +
  summary RPCs

## Acceptance criteria

- Next is disabled when there is only one page of results (no walking off the
  end).
- The footer total reflects the actual default-view row count (not a stale
  whole-table estimate) at this scale.
- Navigating to a valid `?page=N` renders the correct rows for that page.
- Root cause identified (env/config vs. stale stats vs. query bug) and noted in
  the PR.
