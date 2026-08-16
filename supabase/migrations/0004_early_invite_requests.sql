-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — early-invite intake table (0004_early_invite_requests.sql)
--
-- Captures public invite-list requests submitted at /invite. Becomes the
-- source of truth for the admin Invite List surface.
--
-- Posture:
--   - RLS enabled. NO public insert/select/update policy — public anon
--     clients cannot read or write this table at all. The /invite page's
--     server action uses the service-role client to perform an upsert
--     keyed on `email_normalized`. Rationale lives next to the action.
--   - Admins (profiles.role IN admin / super_admin) get full read/write
--     so the back-of-house Invite List page can search, filter, and
--     mark statuses without needing a privileged service-role call.
--   - Soft-tracking columns (`reviewed_at`, `invited_at`, `archived_at`,
--     `converted_at`, `converted_profile_id`, `last_admin_note`) live
--     on the same row so the admin UI never needs a join. Once the
--     real signup flow ships, the converter writes `converted_profile_id`
--     + `converted_at` and the row becomes a permanent attribution
--     record (we deliberately do NOT delete converted leads).
--
-- Naming follows the existing 000N_snake_case_description convention.
-- ─────────────────────────────────────────────────────────────────────────────

-- Enums ----------------------------------------------------------------------
do $$ begin
  create type public.invite_account_type as enum (
    'collector',
    'creator',
    'curator',
    'venue'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.invite_status as enum (
    'new',
    'reviewed',
    'invited',
    'converted',
    'archived'
  );
exception when duplicate_object then null; end $$;

-- Table ----------------------------------------------------------------------
create table if not exists public.early_invite_requests (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),

  -- Lead identity (raw, as the user typed)
  name                   text not null check (length(name) between 1 and 200),
  email                  text not null check (length(email) between 3 and 254),
  -- `email_normalized` is the dedup key. We compute it client-side
  -- (lower + trim) and trust the value here; RLS restricts inserts
  -- to the service role so this is fine for the MVP. If we ever add
  -- a public RLS policy, switch to a generated column or trigger.
  email_normalized       text not null check (length(email_normalized) between 3 and 254),
  phone                  text check (phone is null or length(phone) between 6 and 40),

  account_type           public.invite_account_type not null,
  status                 public.invite_status        not null default 'new',

  -- Consent capture (legal — keep the booleans honest, never overwrite
  -- a `true` with a `false` on duplicate submissions; see the action).
  consent_contact        boolean not null default false,
  consent_sms            boolean not null default false,

  -- Lightweight provenance. Useful for funnel analysis even before
  -- we ship a real analytics pipeline.
  source_path            text,
  referrer               text,
  utm_source             text,
  utm_medium             text,
  utm_campaign           text,
  utm_content            text,
  utm_term               text,

  -- Admin lifecycle markers (set when the admin transitions status).
  reviewed_at            timestamptz,
  invited_at             timestamptz,
  archived_at            timestamptz,

  -- Conversion attribution (populated by the future signup converter).
  converted_at           timestamptz,
  converted_profile_id   uuid references public.profiles(id) on delete set null,

  last_admin_note        text
);

-- updated_at trigger ---------------------------------------------------------
drop trigger if exists early_invite_requests_set_updated_at on public.early_invite_requests;
create trigger early_invite_requests_set_updated_at
  before update on public.early_invite_requests
  for each row execute function public.set_updated_at();

-- Lifecycle marker trigger ---------------------------------------------------
-- Keeps the per-status timestamps consistent with `status` transitions
-- so the admin UI can show "moved to invited 4 days ago" without
-- requiring the client to set the timestamp explicitly.
create or replace function public.early_invite_requests_sync_status_marks()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'reviewed' and new.reviewed_at is null then
    new.reviewed_at := now();
  elsif new.status = 'invited' and new.invited_at is null then
    new.invited_at := now();
  elsif new.status = 'archived' and new.archived_at is null then
    new.archived_at := now();
  elsif new.status = 'converted' and new.converted_at is null then
    new.converted_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists early_invite_requests_status_marks on public.early_invite_requests;
create trigger early_invite_requests_status_marks
  before insert or update of status on public.early_invite_requests
  for each row execute function public.early_invite_requests_sync_status_marks();

-- Indexes --------------------------------------------------------------------
-- Unique on the normalized email is the dedup key the upsert uses.
create unique index if not exists early_invite_requests_email_norm_uniq
  on public.early_invite_requests (email_normalized);

-- Admin-list queries are ORDER BY created_at desc with WHERE status / type
-- predicates. These three indexes cover the common filter combinations.
create index if not exists early_invite_requests_created_at_desc_idx
  on public.early_invite_requests (created_at desc);

create index if not exists early_invite_requests_status_idx
  on public.early_invite_requests (status);

create index if not exists early_invite_requests_account_type_idx
  on public.early_invite_requests (account_type);

create index if not exists early_invite_requests_converted_at_idx
  on public.early_invite_requests (converted_at)
  where converted_at is not null;

-- Helpful for the "search by name / email / phone" admin filter — case-
-- insensitive prefix matches stay cheap with these expression indexes.
create index if not exists early_invite_requests_email_norm_lower_idx
  on public.early_invite_requests (lower(email_normalized));

create index if not exists early_invite_requests_name_lower_idx
  on public.early_invite_requests (lower(name));

-- RLS ------------------------------------------------------------------------
alter table public.early_invite_requests enable row level security;

-- Public anon: NO POLICIES. Both select and insert are blocked by default
-- (RLS-enabled tables deny all access without a matching policy). The
-- /invite server action uses the service-role client which bypasses RLS.

-- Admins: full access (select, insert, update, delete) so the admin UI
-- can search/filter/update statuses without needing service-role calls.
drop policy if exists "early_invite_requests_admin_all" on public.early_invite_requests;
create policy "early_invite_requests_admin_all"
  on public.early_invite_requests for all
  using (public.is_admin())
  with check (public.is_admin());

-- Comments -------------------------------------------------------------------
comment on table public.early_invite_requests is
  'Public early-access invite requests captured at /invite. RLS-locked: '
  'inserts go through the server action only; admins read/update via the '
  'admin Invite List surface.';

comment on column public.early_invite_requests.email_normalized is
  'Lowercase trimmed email used as the dedup key (unique). Server '
  'computes this from the user-supplied email field.';

comment on column public.early_invite_requests.converted_profile_id is
  'Set by the future signup converter when this lead becomes an active '
  'profile. Preserved on conversion so the lead history remains an '
  'attribution record.';
