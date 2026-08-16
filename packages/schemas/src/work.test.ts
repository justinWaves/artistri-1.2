import { describe, expect, it } from 'vitest';

import {
  WorkDraftInputSchema,
  WorkReviewInputSchema,
  WorkSlugSchema,
  WorkUpdateSnippetSchema,
  resolveWorkReviewTransition,
} from './work';

describe('WorkSlugSchema', () => {
  it('accepts lowercase hyphenated slugs', () => {
    expect(WorkSlugSchema.safeParse('low-tide-songs').success).toBe(true);
  });

  it('rejects uppercase and spaces', () => {
    expect(WorkSlugSchema.safeParse('Low Tide').success).toBe(false);
    expect(WorkSlugSchema.safeParse('bad_slug').success).toBe(false);
  });
});

describe('WorkDraftInputSchema', () => {
  it('accepts a minimal valid draft', () => {
    const result = WorkDraftInputSchema.safeParse({
      title: 'Low Tide Songs',
      slug: 'low-tide-songs',
      medium: 'music',
      rights_confirmed: false,
    });
    expect(result.success).toBe(true);
  });

  it('requires title and slug', () => {
    const result = WorkDraftInputSchema.safeParse({
      title: '',
      slug: 'x',
      medium: 'music',
    });
    expect(result.success).toBe(false);
  });
});

describe('WorkUpdateSnippetSchema', () => {
  const base = {
    work_id: '11111111-1111-1111-1111-111111111111',
    snippet_url: 'https://cdn.example.com/snippet.mp3',
    snippet_start_seconds: 0,
    snippet_end_seconds: 30,
  };

  it('accepts a valid snippet window', () => {
    expect(WorkUpdateSnippetSchema.safeParse(base).success).toBe(true);
  });

  it('rejects end before start', () => {
    const result = WorkUpdateSnippetSchema.safeParse({
      ...base,
      snippet_start_seconds: 30,
      snippet_end_seconds: 10,
    });
    expect(result.success).toBe(false);
  });

  it('rejects snippets longer than 90 seconds', () => {
    const result = WorkUpdateSnippetSchema.safeParse({
      ...base,
      snippet_start_seconds: 0,
      snippet_end_seconds: 120,
    });
    expect(result.success).toBe(false);
  });
});

describe('resolveWorkReviewTransition', () => {
  it('approves a submitted work to published and stamps published_at', () => {
    expect(resolveWorkReviewTransition('approve', 'submitted')).toEqual({
      ok: true,
      nextStatus: 'published',
      stampPublishedAt: true,
    });
  });

  it('sends a submitted work back to draft on request changes', () => {
    expect(resolveWorkReviewTransition('request_changes', 'submitted')).toEqual({
      ok: true,
      nextStatus: 'draft',
      stampPublishedAt: false,
    });
  });

  it('features a published work and unfeatures a featured one', () => {
    expect(resolveWorkReviewTransition('feature', 'published')).toEqual({
      ok: true,
      nextStatus: 'featured',
      stampPublishedAt: true,
    });
    expect(resolveWorkReviewTransition('unfeature', 'featured')).toEqual({
      ok: true,
      nextStatus: 'published',
      stampPublishedAt: true,
    });
  });

  it('removes from any live status', () => {
    expect(resolveWorkReviewTransition('remove', 'published').ok).toBe(true);
    expect(resolveWorkReviewTransition('remove', 'submitted').ok).toBe(true);
  });

  it('rejects illegal transitions', () => {
    expect(resolveWorkReviewTransition('feature', 'submitted')).toEqual({
      ok: false,
      reason: 'invalid_transition',
    });
    expect(resolveWorkReviewTransition('unfeature', 'published')).toEqual({
      ok: false,
      reason: 'invalid_transition',
    });
    expect(resolveWorkReviewTransition('approve', 'removed')).toEqual({
      ok: false,
      reason: 'invalid_transition',
    });
  });
});

describe('WorkReviewInputSchema', () => {
  const workId = '11111111-1111-1111-1111-111111111111';

  it('accepts a valid action', () => {
    expect(
      WorkReviewInputSchema.safeParse({ work_id: workId, action: 'approve' })
        .success,
    ).toBe(true);
  });

  it('accepts an optional note', () => {
    expect(
      WorkReviewInputSchema.safeParse({
        work_id: workId,
        action: 'request_changes',
        note: 'Please add rights confirmation.',
      }).success,
    ).toBe(true);
  });

  it('rejects an unknown action', () => {
    expect(
      WorkReviewInputSchema.safeParse({ work_id: workId, action: 'nuke' })
        .success,
    ).toBe(false);
  });
});
