-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — invite-list attribution source (0005_early_invite_requests_source.sql)
--
-- Adds an opaque `source` column to `early_invite_requests` so we can
-- attribute invite intake to the specific channel that brought a lead
-- to `/invite`. Powered by `?source=…` on the public URL — read in
-- the server action, validated against a server-side allowlist, and
-- persisted here.
--
-- Allowed values in the MVP (validated in `apps/web/lib/invite/schema.ts`):
--   business_card · event · studio_visit · founder_outreach · qr
--
-- We keep the column as plain `text` instead of an enum so:
--   1. New channels can be added without a migration (server-side
--      allowlist is the source of truth and easy to update).
--   2. Bad / stale URL params can be safely dropped to NULL in the
--      action without rejecting otherwise-valid submissions.
--
-- Posture:
--   - Idempotent. `add column if not exists` + `if not exists` index.
--   - Nullable. Pre-existing rows stay valid; new rows only set the
--     value when the URL carried a valid `?source=…`.
--   - RLS unchanged — the existing admin-all policy continues to
--     govern reads and writes; the server action's service-role
--     client continues to bypass RLS for inserts.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.early_invite_requests
  add column if not exists source text
    check (source is null or length(source) between 1 and 60);

-- Useful when admin filters / funnel analysis groups by source.
-- Partial index because the column is mostly NULL today.
create index if not exists early_invite_requests_source_idx
  on public.early_invite_requests (source)
  where source is not null;

comment on column public.early_invite_requests.source is
  'Attribution channel from ?source= on /invite (e.g. business_card, '
  'event, studio_visit, founder_outreach, qr). Validated against an '
  'allowlist in the server action; unknown values dropped to NULL.';
