import { describe, expect, it } from 'vitest';

import {
  InviteStatusUpdateInput,
  parseInviteSource,
} from './schema';

describe('parseInviteSource', () => {
  it('accepts allow-listed sources case-insensitively', () => {
    expect(parseInviteSource('QR')).toBe('qr');
    expect(parseInviteSource('business_card')).toBe('business_card');
  });

  it('returns null for unknown sources', () => {
    expect(parseInviteSource('tiktok')).toBeNull();
    expect(parseInviteSource('')).toBeNull();
  });
});

describe('InviteStatusUpdateInput', () => {
  it('accepts valid status transitions payload', () => {
    const result = InviteStatusUpdateInput.safeParse({
      id: '11111111-1111-1111-1111-111111111111',
      status: 'invited',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid status values', () => {
    const result = InviteStatusUpdateInput.safeParse({
      id: '11111111-1111-1111-1111-111111111111',
      status: 'pending',
    });
    expect(result.success).toBe(false);
  });
});
