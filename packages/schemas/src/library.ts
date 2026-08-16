/**
 * Library shapes — Saved / Collected / Signals.
 *
 * Save  = "I want to remember this." (saved_works)
 * Collect = "I want to own / support / unlock." (collected_works)
 * Signal = lightweight behavioral log (work_signals)
 *
 * Distinct from the editorial admin `collections` (which lives in
 * `./collection.ts` — they are NOT the same thing despite the name).
 */

import { z } from 'zod';

export const SavedWorkSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  work_id: z.string().uuid(),
  created_at: z.string().datetime(),
});
export type SavedWork = z.infer<typeof SavedWorkSchema>;

export const CollectedWorkSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  work_id: z.string().uuid(),
  collected_at: z.string().datetime(),
  credit_cost: z.number().int().nonnegative().default(0),
});
export type CollectedWork = z.infer<typeof CollectedWorkSchema>;

export const WorkSignalTypeEnum = z.enum([
  'viewed',
  'dismissed',
  'not_interested_artist',
  'not_interested_type',
]);
export type WorkSignalType = z.infer<typeof WorkSignalTypeEnum>;

export const WorkSignalSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  work_id: z.string().uuid(),
  signal_type: WorkSignalTypeEnum,
  created_at: z.string().datetime(),
});
export type WorkSignal = z.infer<typeof WorkSignalSchema>;

/** Input for recording a new signal — the trust boundary is RLS. */
export const RecordSignalInputSchema = z.object({
  work_id: z.string().uuid(),
  signal_type: WorkSignalTypeEnum,
});
export type RecordSignalInput = z.infer<typeof RecordSignalInputSchema>;
