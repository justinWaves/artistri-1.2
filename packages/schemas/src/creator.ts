import { z } from 'zod';
import { CreatorStatusEnum, VerificationStatusEnum } from './enums';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CreatorSlugSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(slugRegex, 'Use lowercase letters, numbers and hyphens.');

export const CreatorSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid().nullable().optional(),
  slug: CreatorSlugSchema,
  artist_name: z.string().min(1).max(120),
  bio: z.string().max(2000).nullable().optional(),
  location: z.string().max(120).nullable().optional(),
  website_url: z.string().url().nullable().optional(),
  instagram_url: z.string().url().nullable().optional(),
  status: CreatorStatusEnum.default('invited'),
  verification_status: VerificationStatusEnum.default('unverified'),
  invite_code: z.string().min(6).max(64).nullable().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export type Creator = z.infer<typeof CreatorSchema>;

/** Input for creator self-service onboarding. */
export const CreatorOnboardingInputSchema = z.object({
  slug: CreatorSlugSchema,
  artist_name: z.string().min(1).max(120),
  bio: z.string().max(2000).optional(),
  location: z.string().max(120).optional(),
  website_url: z.string().url().optional().or(z.literal('')),
  instagram_url: z.string().url().optional().or(z.literal('')),
});
export type CreatorOnboardingInput = z.infer<typeof CreatorOnboardingInputSchema>;

/** Input for admin creator approval. */
export const CreatorAdminUpdateSchema = z.object({
  status: CreatorStatusEnum.optional(),
  verification_status: VerificationStatusEnum.optional(),
});
export type CreatorAdminUpdate = z.infer<typeof CreatorAdminUpdateSchema>;
