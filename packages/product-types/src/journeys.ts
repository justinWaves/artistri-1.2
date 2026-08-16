/**
 * Artistrí Journey types — canonical (Milestone 3).
 *
 * A Journey is a swipeable narrative container for a Work — 9:16
 * video, photos, text entries, release notes, drafts, artifacts,
 * meaning. Story is part of the product; Journeys are how creators
 * ship process and context alongside the artifact.
 */

/* -------------------- Enums -------------------- */

export type JourneyBlockType =
  | 'video'
  | 'image'
  | 'text'
  | 'audio'
  | 'quote'
  | 'artifact'
  | 'release_note';

/* -------------------- Journey -------------------- */

export interface Journey {
  id: string;
  work_id: string;
  /** Optional Journey title (shown in editor + share surfaces). */
  title: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

/* -------------------- Journey blocks -------------------- */

/**
 * Discriminated union of block payloads. The `type` field on
 * `JourneyBlock` selects the variant used for `payload`.
 */
export type JourneyBlockPayload =
  | { type: 'video'; media_id: string; caption?: string }
  | { type: 'image'; media_id: string; caption?: string }
  | { type: 'text'; text: string }
  | { type: 'audio'; media_id: string; caption?: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'artifact'; media_id: string; description?: string }
  | { type: 'release_note'; release_id: string; note: string };

export interface JourneyBlock {
  id: string;
  journey_id: string;
  type: JourneyBlockType;
  /** Order within the Journey. */
  position: number;
  payload: JourneyBlockPayload;
  created_at: string;
}

/* -------------------- View models -------------------- */

/** A Journey hydrated with its ordered blocks, ready for rendering. */
export interface JourneyWithBlocks {
  journey: Journey;
  blocks: JourneyBlock[];
}
