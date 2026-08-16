-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — tighten work_tags read + media_assets write policies (0020)
--
-- SECURITY FIX (audit 2026-07-24, findings L1 and L2).
--
-- L1 — work_tags_public_read was `using (true)`, so anon could enumerate the
--      tags (and thus work_ids) of draft / submitted / archived / removed
--      works — a metadata leak of unreleased work. Every other public_read
--      policy gates on parent publish state; this one now matches, mirroring
--      works_public_read (status in 'published' | 'featured'). Creators still
--      read their own unpublished works' tags via work_tags_creator_write
--      (FOR ALL includes SELECT, scoped by work ownership); admins via is_admin().
--
-- L2 — media_creator_write validated only that media.creator_id is the caller,
--      NOT that media.work_id references one of the caller's own works. A
--      creator could attach a media row to another creator's work_id. We keep
--      USING scoped to creator ownership (so they manage their own rows) and
--      tighten WITH CHECK so an inserted/updated row may only point at a work
--      the caller owns (or no work at all). No legitimate upload is affected:
--      a creator attaching a cover to their own work, or uploading with no
--      work yet (work_id null), both still pass.
--
-- Posture: replaces two policies in place via drop-if-exists + create
-- (matches the 0001 style); additive, idempotent, re-runnable. No data change.
-- ─────────────────────────────────────────────────────────────────────────────

-- L1: gate work_tags public read on parent-work publish status ------------------
drop policy if exists "work_tags_public_read" on public.work_tags;
create policy "work_tags_public_read"
  on public.work_tags for select
  using (
    exists (
      select 1 from public.works w
      where w.id = work_tags.work_id
        and w.status in ('published', 'featured')
    )
    or public.is_admin()
  );

-- L2: bind media writes to a work the caller actually owns -----------------------
drop policy if exists "media_creator_write" on public.media_assets;
create policy "media_creator_write"
  on public.media_assets for all
  using (creator_id = public.current_creator_id())
  with check (
    creator_id = public.current_creator_id()
    and (
      work_id is null
      or exists (
        select 1 from public.works w
        where w.id = media_assets.work_id
          and w.creator_id = public.current_creator_id()
      )
    )
  );
