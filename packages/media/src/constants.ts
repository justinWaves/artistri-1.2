/**
 * Media constants. Buckets are logical names; a single R2 bucket may host
 * many prefixes for now. We separate paid downloadables from public assets
 * by visibility, not by bucket.
 */

export const MEDIA_PREFIXES = {
  /** Public cover images, low-res previews, profile photos. */
  public: 'public',
  /** Owner-only drafts and original masters. */
  private: 'private',
  /** Paid-download originals, gated by entitlement check. */
  paid: 'paid',
} as const;

export type MediaPrefix = keyof typeof MEDIA_PREFIXES;

export const DEFAULT_UPLOAD_INTENT_TTL_SECONDS = 60 * 10; // 10 minutes
export const DEFAULT_DOWNLOAD_TTL_SECONDS = 60 * 5; // 5 minutes

export const MAX_UPLOAD_BYTES_BY_TYPE: Record<string, number> = {
  image: 50 * 1024 * 1024,
  audio: 500 * 1024 * 1024,
  video: 0, // Routed through Cloudflare Stream — disallow direct R2 video.
  document: 100 * 1024 * 1024,
  archive: 500 * 1024 * 1024,
};
