-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — `early_invite_requests` IP audit column (0007_*)
--
-- Adds a nullable `ip` text column so we can persist the request IP
-- captured at submission time alongside the existing `user_agent`,
-- consent timestamps, and version markers.
--
-- # Why text (not inet)
--
-- Postgres `inet` is the strict type for IP addresses, but it adds
-- friction for two paths we care about:
--
--   - PostgREST surfaces `inet` as a stringified value anyway, so
--     the wire format does not improve.
--   - The rare cases where we receive a non-canonical IP (CDN
--     test header, IPv6 with zone identifier, multi-hop XFF that
--     slipped through the parser) would `inet` reject the insert
--     entirely. With `text` we preserve a degraded value for the
--     audit trail and never block the lead.
--
-- A `check` constraint bounds the length so a malicious header
-- can't bloat a row — IPv6 maxes out around 45 chars; 64 is comfy.
--
-- # Why nullable
--
-- Existing rows from before this migration have no IP. Setting
-- `not null` would require a backfill, but we have no truthful
-- value to backfill with — `unknown` would be worse than `NULL`.
-- New rows from the server action populate the column whenever the
-- request carries a recognisable forwarded-for / real-ip header.
--
-- # Index
--
-- Per-IP clustering analyses (`select ip, count(*) … group by ip`)
-- are the most likely admin query against this column. A partial
-- index keeps cost-of-write low while keeping the lookup fast.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.early_invite_requests
  add column if not exists ip text
    check (ip is null or length(ip) between 1 and 64);

create index if not exists early_invite_requests_ip_created_at_idx
  on public.early_invite_requests (ip, created_at desc)
  where ip is not null;

comment on column public.early_invite_requests.ip is
  'Request IP captured at submission time from x-forwarded-for / '
  'x-real-ip / x-vercel-forwarded-for headers. Nullable so legacy '
  'rows and CDN edge cases never block intake. Used for abuse '
  'triage and TCPA consent audit trail; do NOT surface in any '
  'admin UI without a clear "internal only" treatment.';
