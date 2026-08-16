-- ─────────────────────────────────────────────────────────────────────────────
-- Artistrí — add `food` to the `work_medium` enum (0008_work_medium_food.sql)
--
-- Lauren + Justin landed on Food as a launch content vertical in the
-- Channel surface. The existing `work_medium` enum has `music`,
-- `visual_art`, `film`, `apparel`, `writing`, `sculpture`, `other`
-- but no `food` value, which forced food works into the `other`
-- bucket. This migration adds it so the Channel filter chip for
-- Food can map cleanly to a single DB medium via
-- `verticalToDbMedium('food')` in `@artistri/product-types/channel-filters`.
--
-- Posture: additive only. No existing rows change; no policies
-- change. The `pgrst reload schema` notify is the operator's
-- responsibility after `supabase db push` (see
-- docs/SUPABASE_MIGRATIONS.md).
-- ─────────────────────────────────────────────────────────────────────────────

alter type public.work_medium add value if not exists 'food';
