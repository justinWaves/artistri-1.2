import type { MediaAssetType } from '@artistri/schemas';

/**
 * Asset types accepted by `POST /api/media/upload-intent` for the
 * creator release desk. Video stays blocked until Stream lands.
 */
export const UPLOAD_INTENT_ALLOWED_TYPES = ['image', 'audio'] as const satisfies ReadonlyArray<MediaAssetType>;

export type UploadIntentAllowedType = (typeof UPLOAD_INTENT_ALLOWED_TYPES)[number];

export function isUploadIntentAllowedType(
  value: unknown,
): value is UploadIntentAllowedType {
  return (
    value === 'image' ||
    value === 'audio'
  );
}

/**
 * Build the public CDN URL for an R2 object key.
 * Returns `null` when `CLOUDFLARE_R2_PUBLIC_BASE_URL` is unset.
 */
export function buildPublicAssetUrl(
  objectKey: string,
  cdnBase: string | null | undefined,
): string | null {
  if (!cdnBase) return null;
  const base = cdnBase.replace(/\/$/, '');
  const key = objectKey.replace(/^\//, '');
  return `${base}/${key}`;
}

/**
 * Default hero-media columns when a cover image is attached.
 * Aspect stays `unknown` until we have real dimensions; Channel
 * Stage falls back gracefully. Fit defaults to `cover` (migration 0016).
 */
export function coverImageHeroFields(publicUrl: string): {
  hero_media_url: string;
  hero_media_type: 'image';
  hero_aspect: 'unknown';
  hero_fit_mode: 'cover';
} {
  return {
    hero_media_url: publicUrl,
    hero_media_type: 'image',
    hero_aspect: 'unknown',
    hero_fit_mode: 'cover',
  };
}
