/**
 * Artistrí venue types — canonical (Milestone 3).
 *
 * Venues are the offline counterpart of the platform: rooms with
 * taste — performance spaces, restaurants, galleries, listening
 * rooms — that curate experiences, lineups, dinners, drops, and
 * scenes. A VenueEvent is owned by an Account where type='venue'.
 */

/* -------------------- Enums -------------------- */

export type VenueType =
  | 'performance_room'
  | 'restaurant'
  | 'gallery'
  | 'listening_room'
  | 'studio'
  | 'outdoor'
  | 'other';

export type EventStatus =
  | 'draft'
  | 'scheduled'
  | 'live'
  | 'completed'
  | 'cancelled';

/* -------------------- VenueEvent -------------------- */

export interface VenueEvent {
  id: string;
  /** FK to Account where type='venue'. */
  venue_account_id: string;
  title: string;
  slug: string;
  /** ISO timestamp. */
  starts_at: string;
  /** ISO timestamp. */
  ends_at: string;
  capacity: number | null;
  description: string | null;
  cover_media_id: string | null;
  /** Account ids of performing creators (FK array). */
  performing_creator_account_ids: string[];
  status: EventStatus;
  is_ticketed: boolean;
  ticket_price_cents: number | null;
  created_at: string;
  updated_at: string;
}
