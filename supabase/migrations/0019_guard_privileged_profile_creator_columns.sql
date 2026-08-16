-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — guard privileged columns on profiles & creators (0019)
--
-- SECURITY FIX (audit 2026-07-24, findings C1/F1 + M3 and H1/F2).
--
-- The `profiles_self_update` and `creators_self_update` RLS policies
-- (0001:435-439, 0001:457-461) authorize a user to update *their own*
-- row but place NO column restriction on it. Because Supabase grants the
-- `authenticated` role UPDATE on public.* and RLS is the only trust
-- boundary, any signed-in user can PATCH their own row via PostgREST and:
--
--   * set profiles.role = 'super_admin'  → full platform compromise
--     (is_admin() derives admin status from exactly this column), and
--   * set profiles.credits_balance       → money-equivalent once credits go live, and
--   * set creators.status / verification_status → self-verify + self-publish,
--     bypassing the admin curation + identity gate, and self-mint invite_code.
--
-- We keep the row-scoped self-update policies (users still edit their own
-- display_name, bio, links, etc.) but add BEFORE UPDATE triggers that reject
-- changes to the privileged columns unless the write comes from a privileged
-- backend context (the server-side service-role client, or the migration
-- owner). Every legitimate role/status write in the app already runs through
-- the service-role client — admin staff actions, creator onboarding
-- (lib/onboarding/actions.ts), and the seed/promotion scripts — so those are
-- unaffected. Authenticated/anon PostgREST clients are blocked.
--
-- Posture: additive + idempotent + re-runnable. No policy is dropped; no
-- column or data is changed. Enforcement is defense-in-depth AT the database,
-- independent of any app-layer check.
--
-- Manual verification (should FAIL after this migration, as an authenticated
-- non-admin user, via the browser anon client or PostgREST):
--   update public.profiles set role = 'super_admin' where id = auth.uid();
--   update public.profiles set credits_balance = 999 where id = auth.uid();
--   update public.creators set status = 'curated' where profile_id = auth.uid();
-- Editing a non-privileged column on your own row still succeeds:
--   update public.profiles set display_name = 'New name' where id = auth.uid();
-- ─────────────────────────────────────────────────────────────────────────────

-- True only for privileged backend write contexts. Under PostgREST the request
-- role is switched with `SET LOCAL role` to `anon` / `authenticated` /
-- `service_role`; migrations and SECURITY DEFINER owners run as `postgres` /
-- `supabase_admin`. This function MUST remain SECURITY INVOKER (the default) so
-- `current_user` reflects the caller, not the function owner.
create or replace function public.is_privileged_writer()
returns boolean
language sql
stable
set search_path = public
as $$
  select current_user in (
    'service_role',
    'supabase_admin',
    'supabase_auth_admin',
    'postgres'
  );
$$;

comment on function public.is_privileged_writer() is
  'True only when the executing DB role is a privileged backend/service '
  'context (service_role, migration owner). Used by column-guard triggers to '
  'allow admin/service writes while blocking authenticated/anon PostgREST '
  'clients. Must stay SECURITY INVOKER.';

-- profiles: block self-escalation of role / credits_balance ---------------------
create or replace function public.profiles_guard_privileged_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if public.is_privileged_writer() then
    return new;
  end if;

  if new.role is distinct from old.role then
    raise exception
      'profiles.role can only be changed by an administrator'
      using errcode = '42501';
  end if;

  if new.credits_balance is distinct from old.credits_balance then
    raise exception
      'profiles.credits_balance can only be changed by an administrator'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_guard_privileged_columns on public.profiles;
create trigger profiles_guard_privileged_columns
  before update on public.profiles
  for each row execute function public.profiles_guard_privileged_columns();

-- creators: block self-verification / self-publish / invite-code minting --------
create or replace function public.creators_guard_privileged_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if public.is_privileged_writer() then
    return new;
  end if;

  if new.status is distinct from old.status then
    raise exception
      'creators.status can only be changed by an administrator'
      using errcode = '42501';
  end if;

  if new.verification_status is distinct from old.verification_status then
    raise exception
      'creators.verification_status can only be changed by an administrator'
      using errcode = '42501';
  end if;

  if new.invite_code is distinct from old.invite_code then
    raise exception
      'creators.invite_code can only be changed by an administrator'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists creators_guard_privileged_columns on public.creators;
create trigger creators_guard_privileged_columns
  before update on public.creators
  for each row execute function public.creators_guard_privileged_columns();
