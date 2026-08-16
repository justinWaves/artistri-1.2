/**
 * Artistrí domain types.
 *
 * Schemas in @artistri/schemas remain the source of truth — this file
 * re-exports inferred types and adds a few view models that compose
 * multiple entities (e.g. WorkDetail = work + creator + media).
 */

export type {
  UserRole,
  CreatorStatus,
  WorkMedium,
  WorkStatus,
  WorkHeroMediaType,
  WorkHeroAspect,
  WorkHeroFitMode,
  MediaAssetType,
  MediaVisibility,
  VerificationStatus,
  PurchaseStatus,
  Creator,
  CreatorOnboardingInput,
  CreatorAdminUpdate,
  Work,
  WorkDraftInput,
  WorkAdminUpdate,
  WorkTag,
  MediaAsset,
  UploadIntentRequest,
  UploadIntentResponse,
  SignedDownloadRequest,
  SignedDownloadResponse,
  Edition,
  EditionDraftInput,
  Purchase,
  Entitlement,
  CheckoutRequest,
  CheckoutResponse,
  Collection,
  CollectionDraftInput,
  CollectionWork,
} from '@artistri/schemas';

import type { Collection, Creator, MediaAsset, Work } from '@artistri/schemas';

/** A public-facing work detail page view model. */
export interface WorkDetail {
  work: Work;
  creator: Pick<Creator, 'id' | 'slug' | 'artist_name' | 'verification_status'> & Partial<Creator>;
  media: MediaAsset[];
  is_purchasable: boolean;
}

/** A creator profile page view model. */
export interface CreatorProfile {
  creator: Creator;
  works: Work[];
  cover_media: MediaAsset | null;
}

/** A discovery feed item — minimal shape for the public discovery page. */
export interface DiscoveryItem {
  work: Pick<
    Work,
    | 'id'
    | 'slug'
    | 'title'
    | 'subtitle'
    | 'medium'
    | 'published_at'
    | 'hero_media_url'
    | 'hero_media_type'
    | 'hero_aspect'
    | 'hero_fit_mode'
    | 'hero_poster_url'
    | 'snippet_url'
    | 'snippet_start_seconds'
    | 'snippet_end_seconds'
  > & {
    /**
     * Denormalized save count. Optional because legacy callers
     * (public `/discover`) don't request it. The Channel queries
     * always populate it so the "Popular" sort cursor encodes
     * correctly.
     */
    saved_count?: number;
  };
  creator: Pick<
    Creator,
    'id' | 'slug' | 'artist_name' | 'verification_status' | 'location'
  >;
  /**
   * Legacy cover (joined from `media_assets`). Used as the Channel
   * Stage playback-bar thumbnail AND as the fallback when
   * `work.hero_media_url` is null. Hero takes precedence in the
   * stage frame; cover survives as the small thumbnail and the
   * pre-hero-migration fallback.
   */
  cover_media: Pick<MediaAsset, 'id' | 'public_url' | 'alt_text'> | null;
}

/** A featured collection plus its first few items, for the landing page. */
export interface FeaturedCollection {
  collection: Collection;
  items: DiscoveryItem[];
}

/** Auth context exposed to server components and route handlers. */
export interface AuthContext {
  profile_id: string | null;
  email: string | null;
  role: UserRole;
  creator_id: string | null;
}

import type { UserRole } from '@artistri/schemas';
