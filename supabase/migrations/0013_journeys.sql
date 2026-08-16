-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — journeys + journey_items (0013_journeys.sql)
--
-- A Journey is the "process attached to the work" surface that
-- powers the horizontal strip inside the Work Viewer. Each Work
-- has at most one Journey; each Journey has an ordered list of
-- Journey items.
--
-- Item types:
--   - video       — 9:16 looping clip (Cloudflare Stream playback url)
--   - image_text  — full-bleed image with caption overlay
--   - text        — typography-only card
--
-- The Channel viewer treats Journey as read-only public content.
-- Authoring lives in `/app/create` (one optional text block per
-- work in Phase 6) + an admin tool at `/admin/works/[id]/journey`
-- for seeded works during beta.
--
-- Posture:
--   - RLS: items inherit visibility from the parent journey, which
--     inherits from the parent work. A journey is publicly readable
--     iff its work has status in ('published', 'featured') and
--     `is_public = true` on the journey row.
--   - Creator writes go through their own works (RLS via work
--     ownership join). Admin override stays.
--   - No likes / comments in this slice. The signals + comments
--     tables can land later without disturbing this shape.
-- ─────────────────────────────────────────────────────────────────────────────

do $$ begin
  create type public.journey_item_type as enum (
    'video',
    'image_text',
    'text'
  );
exception when duplicate_object then null; end $$;

-- journeys --------------------------------------------------------------------
create table if not exists public.journeys (
  id          uuid primary key default gen_random_uuid(),
  work_id     uuid not null unique references public.works(id) on delete cascade,
  title       text,
  is_public   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists journeys_set_updated_at on public.journeys;
create trigger journeys_set_updated_at
  before update on public.journeys
  for each row execute function public.set_updated_at();

-- journey_items ---------------------------------------------------------------
-- payload shape (validated in Zod at the schema layer):
--
--   video       { stream_url, poster_url?, duration_seconds?, caption? }
--   image_text  { image_url, alt_text?, caption?, headline? }
--   text        { body, headline? }
create table if not exists public.journey_items (
  id          uuid primary key default gen_random_uuid(),
  journey_id  uuid not null references public.journeys(id) on delete cascade,
  position    integer not null default 0,
  type        public.journey_item_type not null,
  payload     jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (journey_id, position)
);

drop trigger if exists journey_items_set_updated_at on public.journey_items;
create trigger journey_items_set_updated_at
  before update on public.journey_items
  for each row execute function public.set_updated_at();

create index if not exists journey_items_journey_idx
  on public.journey_items (journey_id, position asc);

-- RLS -------------------------------------------------------------------------
alter table public.journeys      enable row level security;
alter table public.journey_items enable row level security;

-- Journeys: publicly readable iff the parent work is visible AND
-- the journey is `is_public = true`. The creator + admins can see
-- non-public journeys for editing.
drop policy if exists "journeys_public_read" on public.journeys;
create policy "journeys_public_read"
  on public.journeys for select
  using (
    (
      is_public
      and exists (
        select 1 from public.works w
        where w.id = journeys.work_id
          and w.status in ('published', 'featured')
      )
    )
    or exists (
      select 1 from public.works w
      where w.id = journeys.work_id
        and w.creator_id = public.current_creator_id()
    )
    or public.is_admin()
  );

drop policy if exists "journeys_creator_write" on public.journeys;
create policy "journeys_creator_write"
  on public.journeys for all
  using (
    exists (
      select 1 from public.works w
      where w.id = journeys.work_id
        and w.creator_id = public.current_creator_id()
    )
  )
  with check (
    exists (
      select 1 from public.works w
      where w.id = journeys.work_id
        and w.creator_id = public.current_creator_id()
    )
  );

drop policy if exists "journeys_admin_all" on public.journeys;
create policy "journeys_admin_all"
  on public.journeys for all
  using (public.is_admin())
  with check (public.is_admin());

-- journey_items: inherit visibility from parent journey.
drop policy if exists "journey_items_public_read" on public.journey_items;
create policy "journey_items_public_read"
  on public.journey_items for select
  using (
    exists (
      select 1
        from public.journeys j
        join public.works    w on w.id = j.work_id
       where j.id = journey_items.journey_id
         and (
           (j.is_public and w.status in ('published', 'featured'))
           or w.creator_id = public.current_creator_id()
           or public.is_admin()
         )
    )
  );

drop policy if exists "journey_items_creator_write" on public.journey_items;
create policy "journey_items_creator_write"
  on public.journey_items for all
  using (
    exists (
      select 1
        from public.journeys j
        join public.works    w on w.id = j.work_id
       where j.id = journey_items.journey_id
         and w.creator_id = public.current_creator_id()
    )
  )
  with check (
    exists (
      select 1
        from public.journeys j
        join public.works    w on w.id = j.work_id
       where j.id = journey_items.journey_id
         and w.creator_id = public.current_creator_id()
    )
  );

drop policy if exists "journey_items_admin_all" on public.journey_items;
create policy "journey_items_admin_all"
  on public.journey_items for all
  using (public.is_admin())
  with check (public.is_admin());

comment on table public.journeys is
  'Per-work narrative container. One Journey per Work. Visibility '
  'follows the parent work + is_public.';
comment on table public.journey_items is
  'Ordered Journey blocks (video / image_text / text). Payload shape '
  'validated at the application layer.';
