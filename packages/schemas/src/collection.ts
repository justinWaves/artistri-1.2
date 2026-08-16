import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CollectionSlugSchema = z
  .string()
  .min(2)
  .max(80)
  .regex(slugRegex, 'Use lowercase letters, numbers and hyphens.');

export const CollectionSchema = z.object({
  id: z.string().uuid(),
  slug: CollectionSlugSchema,
  title: z.string().min(1).max(160),
  description: z.string().max(2000).nullable().optional(),
  is_published: z.boolean().default(false),
  created_by: z.string().uuid().nullable().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type Collection = z.infer<typeof CollectionSchema>;

export const CollectionDraftInputSchema = z.object({
  slug: CollectionSlugSchema,
  title: z.string().min(1).max(160),
  description: z.string().max(2000).optional(),
  is_published: z.boolean().default(false),
});
export type CollectionDraftInput = z.infer<typeof CollectionDraftInputSchema>;

export const CollectionWorkSchema = z.object({
  id: z.string().uuid(),
  collection_id: z.string().uuid(),
  work_id: z.string().uuid(),
  sort_order: z.number().int().default(0),
  created_at: z.string().datetime().optional(),
});
export type CollectionWork = z.infer<typeof CollectionWorkSchema>;
