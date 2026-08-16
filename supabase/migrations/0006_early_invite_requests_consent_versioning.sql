-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — invite-list consent versioning + audit (0006_early_invite_requests_consent_versioning.sql)
--
-- Adds the consent-timestamping + policy-versioning fields the public
-- `/invite` action records when a lead opts in. The /terms and /privacy
-- pages ship in the same release with an effective date of 2026-05-14;
-- this migration captures *which* version of those documents a lead
-- agreed to and *when* each consent was granted.
--
-- New columns (all nullable, additive):
--   consent_contact_at  timestamptz  — set when consent_contact = true
--   consent_sms_at      timestamptz  — set when consent_sms = true
--   terms_version       text         — default '2026-05-14'
--   privacy_version     text         — default '2026-05-14'
--   user_agent          text         — request UA captured server-side
--
-- Posture:
--   - Additive + idempotent. `add column if not exists` keeps the
--     migration safe to re-run / re-apply if a previous attempt
--     partially landed (cf. the 0002 schema-drift incident).
--   - Backfill is best-effort: existing `consent_contact = true` /
--     `consent_sms = true` rows get their timestamps stamped from
--     `created_at`. This is the most honest approximation we have —
--     before this migration we only knew *whether* consent was
--     granted, not *when*.
--   - `terms_version` / `privacy_version` are plain text (not enum)
--     so future versions can roll in without a migration. The server
--     action passes the constants from `apps/web/lib/legal/versions.ts`.
--   - `user_agent` is captured server-side from the `User-Agent`
--     request header and is NEVER surfaced in public UI. The admin
--     row-actions menu may surface a redacted summary in a future
--     pass; for now it lives in the row for legal traceability only.
--
-- RLS unchanged — the existing admin-all policy continues to govern
-- reads/writes; the server action's service-role client continues to
-- bypass RLS for inserts.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.early_invite_requests
  add column if not exists consent_contact_at timestamptz;

alter table public.early_invite_requests
  add column if not exists consent_sms_at timestamptz;

alter table public.early_invite_requests
  add column if not exists terms_version text default '2026-05-14';

alter table public.early_invite_requests
  add column if not exists privacy_version text default '2026-05-14';

alter table public.early_invite_requests
  add column if not exists user_agent text;

-- Backfill consent timestamps for rows captured before this migration.
-- We use `created_at` because that's the closest honest approximation
-- of when consent was granted (the row was inserted as part of the
-- same form submission that recorded the consent flag).
update public.early_invite_requests
   set consent_contact_at = created_at
 where consent_contact = true
   and consent_contact_at is null;

update public.early_invite_requests
   set consent_sms_at = created_at
 where consent_sms = true
   and consent_sms_at is null;

-- Backfill the version stamps for legacy rows so admin filters /
-- exports never have to reason about NULL versions. New rows get the
-- default ('2026-05-14') automatically; this catches anything that
-- predated the column having a default.
update public.early_invite_requests
   set terms_version = '2026-05-14'
 where terms_version is null;

update public.early_invite_requests
   set privacy_version = '2026-05-14'
 where privacy_version is null;

comment on column public.early_invite_requests.consent_contact_at is
  'Timestamp the lead granted contact consent (required at intake). '
  'Server action sets this to now() when consent_contact transitions '
  'to true; preserved on duplicate submissions.';

comment on column public.early_invite_requests.consent_sms_at is
  'Timestamp the lead opted in to SMS (only set when consent_sms = true '
  'AND a valid phone number is on file). Server forces NULL when phone '
  'is missing.';

comment on column public.early_invite_requests.terms_version is
  'Version (effective date) of the Terms of Service the lead agreed '
  'to at submission. Plain text so we never need a migration to roll '
  'a new version.';

comment on column public.early_invite_requests.privacy_version is
  'Version (effective date) of the Privacy Policy in force when the '
  'lead submitted. Sibling to terms_version.';

comment on column public.early_invite_requests.user_agent is
  'Request User-Agent captured server-side at submission for legal '
  'traceability. Not surfaced in public UI; admin surfaces redact / '
  'truncate when displayed.';
