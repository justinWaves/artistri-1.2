-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — profiles.credits_balance (0014_profiles_credits_balance.sql)
--
-- Visual scaffold only. The Channel + Work Viewer surface a small
-- credits chip in the top nav so the credit model becomes legible
-- before the payment / Stripe integration ships in M7. During
-- private beta:
--
--   - `credits_balance` is read-only from the app's perspective.
--   - Admins can seed test balances via `update profiles set
--     credits_balance = 50 where id = …`.
--   - The Collect action does NOT debit credits (see
--     migration 0011 comment on `collected_works.credit_cost`).
--
-- Posture: additive, defaulted, non-null. No RLS change — the
-- existing `profiles_self_select` policy already lets a profile
-- read its own row.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.profiles
  add column if not exists credits_balance integer not null default 0;

do $$ begin
  alter table public.profiles
    add constraint profiles_credits_balance_nonneg
    check (credits_balance >= 0);
exception when duplicate_object then null; end $$;

comment on column public.profiles.credits_balance is
  'Visual scaffold for the future credits wallet. Read-only from '
  'the /app surface during private beta; no balance debits occur '
  'on Collect. Admins seed test balances directly.';
