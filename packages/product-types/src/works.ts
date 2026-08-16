/**
 * Artistrí work / release / collection types — canonical (Milestone 3).
 *
 * See `docs/PRODUCT_ARCHITECTURE.md`.
 *
 * A Work is the canonical creative artifact (a song, a print, a film,
 * a book, a culinary experience). A Release is the publishing event
 * for a Work. A Collection is a curated grouping of Works owned by
 * an Account (Curator publishes; Collector library uses sub-shelves).
 */

/* -------------------- Enums -------------------- */

export type WorkMedium =
  | 'music_track'
  | 'music_album'
  | 'video'
  | 'film'
  | 'image'
  | 'print'
  | 'book'
  | 'culinary'
  | 'object'
  | 'other';

export type WorkStatus =
  | 'draft'
  | 'scheduled'
  | 'published'
  | 'archived';

export type ReleaseStatus =
  | 'draft'
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'cancelled';

export type CollectionVisibility =
  | 'private'
  | 'unlisted'
  | 'public';

/* -------------------- Work -------------------- */

export interface Work {
  id: string;
  /** FK to Account where type='creator'. */
  creator_account_id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  medium: WorkMedium;
  status: WorkStatus;
  description: string | null;
  cover_media_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

/* -------------------- Release -------------------- */

export interface Release {
  id: string;
  work_id: string;
  status: ReleaseStatus;
  /** Intended publish time (ISO timestamp). */
  release_at: string;
  /** True if exclusive to Artistrí for some window. */
  is_exclusive: boolean;
  notes: string | null;
  created_at: string;
}

/* -------------------- Collection -------------------- */

export interface Collection {
  id: string;
  /** FK to Account that owns this collection. */
  owner_account_id: string;
  title: string;
  slug: string;
  description: string | null;
  visibility: CollectionVisibility;
  cover_media_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CollectionWork {
  id: string;
  collection_id: string;
  work_id: string;
  /** Order within the collection. */
  position: number;
  /** Per-work note, used by Curator-published collections. */
  curator_note: string | null;
}

/* -------------------- Library (per Profile) -------------------- */

export interface Library {
  id: string;
  profile_id: string;
  visibility: CollectionVisibility;
  created_at: string;
}

export interface LibraryItem {
  id: string;
  library_id: string;
  work_id: string;
  saved_at: string;
  note: string | null;
}
