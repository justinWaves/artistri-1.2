-- Structured identity fields on profiles + founder promotions.
-- Replaces legacy single-column display_name with first_name / last_name
-- (+ optional title, birthday, phone) for clearer Staff UI / HR-ish clarity.

-- New columns --------------------------------------------------------------
alter table public.profiles add column if not exists first_name text;
alter table public.profiles add column if not exists last_name text;
alter table public.profiles add column if not exists title text;
alter table public.profiles add column if not exists birthday date;
alter table public.profiles add column if not exists phone text;

-- Back-fill first_name / last_name from display_name before we drop it.
-- Regex splits on the first token vs remainder ("Jane Doe Smith" → Jane | Doe Smith).
update public.profiles
set
  first_name = case
    when display_name is null or trim(display_name) = '' then null
    else trim((regexp_match(trim(display_name), '^([^[:space:]]+)'))[1])
  end,
  last_name = case
    when display_name is null or trim(display_name) = '' then null
    else nullif(trim(regexp_replace(trim(display_name), '^[^[:space:]]+[[:space:]]*', '')), '')
  end
where first_name is null and last_name is null;

alter table public.profiles drop column if exists display_name;

-- Trigger: provision profile rows with optional names from auth metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  initial_admin_email text := current_setting('artistri.initial_admin_email', true);
  assigned_role public.user_role := 'user';
  meta_first text;
  meta_last text;
begin
  if initial_admin_email is not null
     and initial_admin_email <> ''
     and lower(new.email) = lower(initial_admin_email) then
    assigned_role := 'super_admin';
  end if;

  meta_first := nullif(trim(coalesce(new.raw_user_meta_data->>'first_name', '')), '');
  meta_last := nullif(trim(coalesce(new.raw_user_meta_data->>'last_name', '')), '');

  insert into public.profiles (id, email, role, first_name, last_name)
  values (new.id, new.email, assigned_role, meta_first, meta_last)
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Founder promotions (single source of truth on deploy — adjust emails here if needed).
update public.profiles
set role = 'super_admin'::public.user_role,
    title = coalesce(title, 'Founder and CEO')
where lower(email) = lower('lorynn@artistriapp.com');

update public.profiles
set role = 'super_admin'::public.user_role,
    title = coalesce(title, 'Founder and CTO')
where lower(email) = lower('justin@artistriapp.com');
