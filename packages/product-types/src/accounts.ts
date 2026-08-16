/**
 * Artistrí account / profile types — canonical (Milestone 3).
 *
 * See `docs/ACCOUNT_TYPES.md` and `docs/PRODUCT_ARCHITECTURE.md`.
 *
 * A Profile is a single human. An Account is a workspace identity
 * the Profile operates under. A single Profile may hold memberships
 * in many Accounts via `AccountMembership` — one Profile can be
 * Collector + Creator + Curator + Venue over time.
 */

/* -------------------- Enums -------------------- */

export type AccountType =
  | 'collector'
  | 'creator'
  | 'curator'
  | 'venue';

export type AccountStatus =
  | 'draft'
  | 'invited'
  | 'applied'
  | 'approved'
  | 'active'
  | 'suspended';

export type AccountRole =
  | 'owner'
  | 'admin'
  | 'editor'
  | 'viewer';

export type CreatorVerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified';

export type CollectorLibraryVisibility =
  | 'private'
  | 'shared'
  | 'public';

/* -------------------- Profile + Account -------------------- */

/** A single human, regardless of what account roles they hold. */
export interface Profile {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  title: string | null;
  birthday: string | null;
  phone: string | null;
  avatar_media_id: string | null;
  /** When set, the Profile lands here after sign-in. */
  default_account_id: string | null;
  created_at: string;
  updated_at: string;
}

/** The workspace identity a Profile operates under. */
export interface Account {
  id: string;
  type: AccountType;
  status: AccountStatus;
  /** Public URL slug for non-collector account types. */
  slug: string | null;
  display_name: string;
  about: string | null;
  cover_media_id: string | null;
  created_at: string;
  updated_at: string;
}

/** Many-to-many join between Profile and Account. */
export interface AccountMembership {
  id: string;
  profile_id: string;
  account_id: string;
  role: AccountRole;
  created_at: string;
  invited_by_profile_id: string | null;
}

/* -------------------- Type-specific profile metadata --------------------
 * Each profile-type table is joined 1:1 to Account by `account_id`.
 * Implementation tip: separate tables (one per type) over a polymorphic
 * JSON blob — the visual differences across account types are large
 * enough that constraints + indexes benefit from explicit columns.
 */

export interface CreatorProfile {
  account_id: string;                          // FK to Account where type='creator'
  artist_name: string;
  bio: string | null;
  primary_medium: string | null;               // see WorkMedium in ./works
  links: ProfileLink[] | null;
  verification_status: CreatorVerificationStatus;
  open_to_collab: boolean;
}

export interface CollectorProfile {
  account_id: string;
  pronouns: string | null;
  library_visibility: CollectorLibraryVisibility;
}

export interface CuratorProfile {
  account_id: string;
  curatorial_voice: string | null;
  /** Denormalized count of public collections — kept here for cheap reads. */
  notable_collections_count: number;
}

export interface VenueProfile {
  account_id: string;
  city: string;
  region: string | null;
  country: string;
  /** see VenueType in ./venues */
  venue_type: string;
  capacity: number | null;
  about_room: string | null;
}

/* -------------------- Helpers -------------------- */

export interface ProfileLink {
  label: string;
  href: string;
}

/** Convenience union of all profile types. */
export type AnyAccountProfile =
  | CreatorProfile
  | CollectorProfile
  | CuratorProfile
  | VenueProfile;
