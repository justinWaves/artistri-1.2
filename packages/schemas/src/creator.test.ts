import { describe, expect, it } from 'vitest';

import { CreatorOnboardingInputSchema, CreatorSlugSchema } from './creator';

describe('CreatorSlugSchema', () => {
  it('accepts lowercase hyphenated slugs', () => {
    expect(CreatorSlugSchema.safeParse('mara-okafor').success).toBe(true);
    expect(CreatorSlugSchema.safeParse('a1').success).toBe(true);
  });

  it('rejects uppercase, spaces, and underscores', () => {
    expect(CreatorSlugSchema.safeParse('Mara').success).toBe(false);
    expect(CreatorSlugSchema.safeParse('mara okafor').success).toBe(false);
    expect(CreatorSlugSchema.safeParse('mara_okafor').success).toBe(false);
    expect(CreatorSlugSchema.safeParse('-mara').success).toBe(false);
    expect(CreatorSlugSchema.safeParse('mara-').success).toBe(false);
  });
});

describe('CreatorOnboardingInputSchema', () => {
  it('accepts a minimal valid profile', () => {
    const result = CreatorOnboardingInputSchema.safeParse({
      slug: 'mara-okafor',
      artist_name: 'Mara Okafor',
    });
    expect(result.success).toBe(true);
  });

  it('allows empty optional URLs', () => {
    const result = CreatorOnboardingInputSchema.safeParse({
      slug: 'mara-okafor',
      artist_name: 'Mara Okafor',
      website_url: '',
      instagram_url: '',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid URLs when provided', () => {
    const result = CreatorOnboardingInputSchema.safeParse({
      slug: 'mara-okafor',
      artist_name: 'Mara Okafor',
      website_url: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('requires artist name and slug', () => {
    expect(
      CreatorOnboardingInputSchema.safeParse({
        slug: '',
        artist_name: '',
      }).success,
    ).toBe(false);
  });
});
