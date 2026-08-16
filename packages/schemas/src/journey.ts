/**
 * Journey + Journey item schemas.
 *
 * A Journey is the "process attached to the work" narrative
 * container. Items are ordered (video / image_text / text) blocks
 * authored by the creator or admin. The Work Viewer renders them
 * as a horizontal strip beside the work cover.
 *
 * Payload shapes are validated here (Zod) — the DB stores `payload`
 * as untyped `jsonb`. Treat this file as the source of truth for
 * "what's inside payload".
 */

import { z } from 'zod';

export const JourneyItemTypeEnum = z.enum(['video', 'image_text', 'text']);
export type JourneyItemType = z.infer<typeof JourneyItemTypeEnum>;

/* ---------- payloads ---------- */

export const JourneyVideoPayloadSchema = z.object({
  stream_url: z.string().url(),
  poster_url: z.string().url().nullable().optional(),
  duration_seconds: z.number().int().positive().nullable().optional(),
  caption: z.string().max(500).nullable().optional(),
});
export type JourneyVideoPayload = z.infer<typeof JourneyVideoPayloadSchema>;

export const JourneyImageTextPayloadSchema = z.object({
  image_url: z.string().url(),
  alt_text: z.string().max(500).nullable().optional(),
  headline: z.string().max(160).nullable().optional(),
  caption: z.string().max(2000).nullable().optional(),
});
export type JourneyImageTextPayload = z.infer<
  typeof JourneyImageTextPayloadSchema
>;

export const JourneyTextPayloadSchema = z.object({
  headline: z.string().max(160).nullable().optional(),
  body: z.string().min(1).max(4000),
});
export type JourneyTextPayload = z.infer<typeof JourneyTextPayloadSchema>;

export const JourneyItemPayloadSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('video') }).merge(JourneyVideoPayloadSchema),
  z
    .object({ type: z.literal('image_text') })
    .merge(JourneyImageTextPayloadSchema),
  z.object({ type: z.literal('text') }).merge(JourneyTextPayloadSchema),
]);
export type JourneyItemPayload = z.infer<typeof JourneyItemPayloadSchema>;

/* ---------- rows ---------- */

export const JourneySchema = z.object({
  id: z.string().uuid(),
  work_id: z.string().uuid(),
  title: z.string().max(160).nullable().optional(),
  is_public: z.boolean().default(true),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type Journey = z.infer<typeof JourneySchema>;

export const JourneyItemSchema = z.object({
  id: z.string().uuid(),
  journey_id: z.string().uuid(),
  position: z.number().int().nonnegative(),
  type: JourneyItemTypeEnum,
  /** Raw jsonb. Validate the typed shape with `parseJourneyItemPayload`. */
  payload: z.record(z.unknown()),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type JourneyItem = z.infer<typeof JourneyItemSchema>;

/**
 * Parse a row's raw `payload` jsonb according to its `type`
 * column. Returns `null` if the payload is malformed — callers
 * (the Work Viewer) gracefully skip malformed items rather than
 * throwing, because a single bad item shouldn't kill the strip.
 */
export function parseJourneyItemPayload(
  item: Pick<JourneyItem, 'type' | 'payload'>,
): JourneyItemPayload | null {
  const tagged = { type: item.type, ...(item.payload ?? {}) };
  const parsed = JourneyItemPayloadSchema.safeParse(tagged);
  return parsed.success ? parsed.data : null;
}

/* ---------- inputs ---------- */

/** Input for creating / updating a single journey item from the app. */
export const JourneyItemInputSchema = z.object({
  position: z.number().int().nonnegative(),
  payload: JourneyItemPayloadSchema,
});
export type JourneyItemInput = z.infer<typeof JourneyItemInputSchema>;
