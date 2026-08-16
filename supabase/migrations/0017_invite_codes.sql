-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — invite codes on early_invite_requests (0017)
--
-- Per-row, email-bound, single-use invite codes for invite-gated creator
-- (and later curator/venue) onboarding. Admin "Send invite" mints a code;
-- redemption (WS3) validates email match + unredeemed + not revoked.
--
-- Columns are nullable so existing leads are unchanged until invited.
-- Unique partial index ignores nulls (Postgres UNIQUE allows many NULLs
-- by default; the partial index makes the intent explicit).
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.early_invite_requests
  add column if not exists invite_code text,
  add column if not exists invite_code_issued_at timestamptz,
  add column if not exists invite_code_redeemed_at timestamptz,
  add column if not exists invite_code_revoked_at timestamptz;

-- One active code string globally (when present).
create unique index if not exists early_invite_requests_invite_code_uniq
  on public.early_invite_requests (invite_code)
  where invite_code is not null;

comment on column public.early_invite_requests.invite_code is
  'Unguessable single-use invite code minted by admin Send invite. '
  'Redeemed at /app/onboarding; email must match email_normalized.';

comment on column public.early_invite_requests.invite_code_issued_at is
  'When the current invite_code was minted (Send invite / Resend).';

comment on column public.early_invite_requests.invite_code_redeemed_at is
  'When the code was consumed during onboarding. Null until redeemed.';

comment on column public.early_invite_requests.invite_code_revoked_at is
  'When an admin revoked the code. Non-null codes fail validation.';
