import { z } from 'zod';

export const UserRoleEnum = z.enum(['user', 'creator', 'admin', 'super_admin']);
export type UserRole = z.infer<typeof UserRoleEnum>;

export const CreatorStatusEnum = z.enum([
  'invited',
  'onboarded',
  'curated',
  'identity_verified',
  'suspended',
]);
export type CreatorStatus = z.infer<typeof CreatorStatusEnum>;

export const WorkMediumEnum = z.enum([
  'music',
  'visual_art',
  'film',
  'apparel',
  'writing',
  'sculpture',
  'food',
  'other',
]);
export type WorkMedium = z.infer<typeof WorkMediumEnum>;

export const WorkStatusEnum = z.enum([
  'draft',
  'submitted',
  'approved',
  'published',
  'featured',
  'archived',
  'removed',
]);
export type WorkStatus = z.infer<typeof WorkStatusEnum>;

export const MediaAssetTypeEnum = z.enum(['image', 'audio', 'video', 'document', 'archive']);
export type MediaAssetType = z.infer<typeof MediaAssetTypeEnum>;

/**
 * Hero-media enums for `public.works` (migration `0016`).
 *
 * One adaptive primary hero asset per work. `<ChannelScreen>` picks
 * its render strategy from these fields: the `Type` enum decides
 * `<img>` vs `<video>`; `Aspect` drives letterbox vs edge-to-edge;
 * `FitMode` is the override for paintings / object art that must not
 * be cropped.
 */
export const WorkHeroMediaTypeEnum = z.enum(['image', 'video']);
export type WorkHeroMediaType = z.infer<typeof WorkHeroMediaTypeEnum>;

export const WorkHeroAspectEnum = z.enum([
  'portrait',
  'square',
  'landscape',
  'unknown',
]);
export type WorkHeroAspect = z.infer<typeof WorkHeroAspectEnum>;

export const WorkHeroFitModeEnum = z.enum(['contain', 'cover']);
export type WorkHeroFitMode = z.infer<typeof WorkHeroFitModeEnum>;

export const MediaVisibilityEnum = z.enum(['public', 'private', 'paid']);
export type MediaVisibility = z.infer<typeof MediaVisibilityEnum>;

export const VerificationStatusEnum = z.enum([
  'unverified',
  'curated',
  'identity_verified',
  'authorship_verified',
]);
export type VerificationStatus = z.infer<typeof VerificationStatusEnum>;

export const PurchaseStatusEnum = z.enum(['pending', 'paid', 'refunded', 'disputed', 'failed']);
export type PurchaseStatus = z.infer<typeof PurchaseStatusEnum>;
