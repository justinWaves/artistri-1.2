import { describe, expect, it } from 'vitest';

import {
  buildPublicAssetUrl,
  coverImageHeroFields,
  isUploadIntentAllowedType,
} from './upload-intent';

describe('isUploadIntentAllowedType', () => {
  it('allows image and audio', () => {
    expect(isUploadIntentAllowedType('image')).toBe(true);
    expect(isUploadIntentAllowedType('audio')).toBe(true);
  });

  it('rejects video and other types', () => {
    expect(isUploadIntentAllowedType('video')).toBe(false);
    expect(isUploadIntentAllowedType('document')).toBe(false);
    expect(isUploadIntentAllowedType(null)).toBe(false);
  });
});

describe('buildPublicAssetUrl', () => {
  it('joins base and key without double slashes', () => {
    expect(buildPublicAssetUrl('creators/a/cover.jpg', 'https://pub.example.r2.dev/')).toBe(
      'https://pub.example.r2.dev/creators/a/cover.jpg',
    );
  });

  it('returns null when CDN base is missing', () => {
    expect(buildPublicAssetUrl('x', null)).toBeNull();
    expect(buildPublicAssetUrl('x', undefined)).toBeNull();
  });
});

describe('coverImageHeroFields', () => {
  it('sets image hero defaults for Channel Stage', () => {
    expect(coverImageHeroFields('https://cdn.example/cover.jpg')).toEqual({
      hero_media_url: 'https://cdn.example/cover.jpg',
      hero_media_type: 'image',
      hero_aspect: 'unknown',
      hero_fit_mode: 'cover',
    });
  });
});
