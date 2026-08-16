import { z } from 'zod';
import {
  WorkHeroAspectEnum,
  WorkHeroFitModeEnum,
  WorkHeroMediaTypeEnum,
  WorkMediumEnum,
  WorkStatusEnum,
  type WorkStatus,
} from './enums';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const WorkSlugSchema = z
  .string()
  .min(2)
  .max(80)
  .regex(slugRegex, 'Use lowercase letters, numbers and hyphens.');

export const WorkSchema = z.object({
  id: z.string().uuid(),
  creator_id: z.string().uuid(),
  slug: WorkSlugSchema,
  title: z.string().min(1).max(160),
  subtitle: z.string().max(240).nullable().optional(),
  medium: WorkMediumEnum,
  status: WorkStatusEnum.default('draft'),
  story: z.string().max(8000).nullable().optional(),
  process_notes: z.string().max(8000).nullable().optional(),
  ai_assistance_disclosure: z.string().max(2000).nullable().optional(),
  rights_confirmed: z.boolean().default(false),
  published_at: z.string().datetime().nullable().optional(),
  // Denormalized count of saved_works rows. Maintained by DB trigger.
  saved_count: z.number().int().nonnegative().optional(),
  // Music-only snippet metadata. All three are null on non-music works.
  snippet_url: z.string().url().nullable().optional(),
  snippet_start_seconds: z.number().int().nonnegative().nullable().optional(),
  snippet_end_seconds: z.number().int().nonnegative().nullable().optional(),
  /**
   * Hero-media metadata (migration `0016`). One adaptive primary
   * asset per work, rendered by `<ChannelScreen>` on the Channel
   * Stage. Null on legacy works; UI falls back to the first
   * `media_assets` image via `pickCover()` in
   * `packages/db/src/queries/works.ts`.
   *
   * URLs are stored relative-or-absolute (e.g. `/seed/.../loop.webm`
   * for prototype seed media, or the full R2 CDN URL once the upload
   * flow attaches real assets). The `.url()` Zod check is relaxed
   * to plain `.string()` so root-relative seed paths validate.
   */
  hero_media_url: z.string().min(1).nullable().optional(),
  hero_media_type: WorkHeroMediaTypeEnum.nullable().optional(),
  hero_aspect: WorkHeroAspectEnum.nullable().optional(),
  hero_fit_mode: WorkHeroFitModeEnum.nullable().optional(),
  hero_poster_url: z.string().min(1).nullable().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export type Work = z.infer<typeof WorkSchema>;

/**
 * Input shape for the music-snippet selection step in `/app/create`.
 * Enforced range: 0 ≤ start < end ≤ start + 90s. Mirrors the DB
 * check constraint in `0010_works_snippet_columns.sql`.
 */
export const WorkUpdateSnippetSchema = z
  .object({
    work_id: z.string().uuid(),
    snippet_url: z.string().url(),
    snippet_start_seconds: z.number().int().min(0).max(60 * 60),
    snippet_end_seconds: z.number().int().min(1).max(60 * 60),
  })
  .refine((v) => v.snippet_end_seconds > v.snippet_start_seconds, {
    message: 'Snippet end must be greater than start.',
    path: ['snippet_end_seconds'],
  })
  .refine(
    (v) => v.snippet_end_seconds - v.snippet_start_seconds <= 90,
    {
      message: 'Snippet must be 90 seconds or shorter.',
      path: ['snippet_end_seconds'],
    },
  );
export type WorkUpdateSnippet = z.infer<typeof WorkUpdateSnippetSchema>;

/** Input shape used by the creator portal "new work" form. */
export const WorkDraftInputSchema = z.object({
  title: z.string().min(1).max(160),
  subtitle: z.string().max(240).optional(),
  slug: WorkSlugSchema,
  medium: WorkMediumEnum,
  story: z.string().max(8000).optional(),
  process_notes: z.string().max(8000).optional(),
  ai_assistance_disclosure: z.string().max(2000).optional(),
  rights_confirmed: z.boolean().default(false),
});
export type WorkDraftInput = z.infer<typeof WorkDraftInputSchema>;

/** Input shape used when an admin moderates a work. */
export const WorkAdminUpdateSchema = z.object({
  status: WorkStatusEnum.optional(),
  feature: z.boolean().optional(),
});
export type WorkAdminUpdate = z.infer<typeof WorkAdminUpdateSchema>;

/* -------------------- admin review queue (WS4) -------------------- */

/**
 * The discrete moderation actions an admin can take on a work in the
 * `/admin/works` review queue. Each maps to a target `work_status`
 * and the set of source statuses it is legal from.
 */
export const WorkReviewActionEnum = z.enum([
  'approve',
  'request_changes',
  'feature',
  'unfeature',
  'remove',
]);
export type WorkReviewAction = z.infer<typeof WorkReviewActionEnum>;

/** Form input for a single review action. */
export const WorkReviewInputSchema = z.object({
  work_id: z.string().uuid(),
  action: WorkReviewActionEnum,
  /** Only consumed by `request_changes`; ignored otherwise. */
  note: z.string().max(2000).optional(),
});
export type WorkReviewInput = z.infer<typeof WorkReviewInputSchema>;

export type WorkReviewTransition =
  | { ok: true; nextStatus: WorkStatus; stampPublishedAt: boolean }
  | { ok: false; reason: 'invalid_transition' };

/**
 * Legal source → target transitions for each admin review action.
 * Kept as data so it's trivially unit-testable and the action layer
 * stays declarative.
 */
const REVIEW_TRANSITIONS: Record<
  WorkReviewAction,
  { from: WorkStatus[]; to: WorkStatus }
> = {
  approve: { from: ['submitted', 'approved', 'draft'], to: 'published' },
  request_changes: {
    from: ['submitted', 'approved', 'published', 'featured'],
    to: 'draft',
  },
  feature: { from: ['published'], to: 'featured' },
  unfeature: { from: ['featured'], to: 'published' },
  remove: {
    from: ['draft', 'submitted', 'approved', 'published', 'featured', 'archived'],
    to: 'removed',
  },
};

/**
 * Pure resolver: given an action and the work's current status,
 * return the next status (or reject). `stampPublishedAt` signals the
 * caller to set `published_at = now()` when it is still null — used
 * for the first move onto the Channel.
 */
export function resolveWorkReviewTransition(
  action: WorkReviewAction,
  currentStatus: WorkStatus,
): WorkReviewTransition {
  const rule = REVIEW_TRANSITIONS[action];
  if (!rule.from.includes(currentStatus)) {
    return { ok: false, reason: 'invalid_transition' };
  }
  return {
    ok: true,
    nextStatus: rule.to,
    stampPublishedAt: rule.to === 'published' || rule.to === 'featured',
  };
}

export const WorkTagSchema = z.object({
  id: z.string().uuid().optional(),
  work_id: z.string().uuid(),
  tag: z
    .string()
    .min(1)
    .max(48)
    .regex(/^[a-z0-9-]+$/),
});
export type WorkTag = z.infer<typeof WorkTagSchema>;
