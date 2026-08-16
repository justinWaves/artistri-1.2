-- Idempotent: promote founding operators to super_admin even when earlier
-- migrations were skipped or profiles stayed at `admin` after manual fixes.
-- Works on minimal `profiles` (migration 0001): only touches `role`.
-- Optional titles live in 0002 once `title` exists.

update public.profiles
set role = 'super_admin'::public.user_role
where lower(email) = lower('lorynn@artistriapp.com');

update public.profiles
set role = 'super_admin'::public.user_role
where lower(email) = lower('justin@artistriapp.com');
