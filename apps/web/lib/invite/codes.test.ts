import { describe, expect, it } from 'vitest';

import {
  buildInviteSignupUrl,
  canonicalizeInviteCode,
  formatInviteCodeForDisplay,
  generateInviteCode,
  normalizeEmailForInvite,
  normalizeInviteCode,
  validateInviteCodeRedemption,
} from './codes';

describe('generateInviteCode', () => {
  it('produces dashed 12-char codes', () => {
    const code = generateInviteCode();
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });

  it('produces unique values across calls', () => {
    const a = generateInviteCode();
    const b = generateInviteCode();
    expect(a).not.toBe(b);
  });
});

describe('normalizeInviteCode / format', () => {
  it('strips dashes and spaces', () => {
    expect(normalizeInviteCode('k7m2 qh9p-xw4r')).toBe('K7M2QH9PXW4R');
  });

  it('round-trips display format', () => {
    expect(formatInviteCodeForDisplay('K7M2QH9PXW4R')).toBe('K7M2-QH9P-XW4R');
    expect(canonicalizeInviteCode('k7m2-qh9p-xw4r')).toBe('K7M2-QH9P-XW4R');
  });
});

describe('buildInviteSignupUrl', () => {
  it('builds signup link with invite query', () => {
    expect(buildInviteSignupUrl('K7M2-QH9P-XW4R', 'https://artistri.app/')).toBe(
      'https://artistri.app/signup?invite=K7M2-QH9P-XW4R',
    );
  });
});

describe('validateInviteCodeRedemption', () => {
  const row = {
    invite_code: 'K7M2-QH9P-XW4R',
    invite_code_revoked_at: null as string | null,
    invite_code_redeemed_at: null as string | null,
    email_normalized: 'creator@example.com',
  };

  it('accepts matching code + email', () => {
    expect(
      validateInviteCodeRedemption({
        row,
        code: 'k7m2qh9pxw4r',
        email: 'Creator@Example.com',
      }),
    ).toEqual({ ok: true });
  });

  it('rejects missing row', () => {
    expect(
      validateInviteCodeRedemption({
        row: null,
        code: 'K7M2-QH9P-XW4R',
        email: 'creator@example.com',
      }),
    ).toEqual({ ok: false, reason: 'not_found' });
  });

  it('rejects revoked codes', () => {
    expect(
      validateInviteCodeRedemption({
        row: { ...row, invite_code_revoked_at: '2026-01-01T00:00:00Z' },
        code: row.invite_code,
        email: row.email_normalized,
      }),
    ).toEqual({ ok: false, reason: 'revoked' });
  });

  it('rejects redeemed codes', () => {
    expect(
      validateInviteCodeRedemption({
        row: { ...row, invite_code_redeemed_at: '2026-01-01T00:00:00Z' },
        code: row.invite_code,
        email: row.email_normalized,
      }),
    ).toEqual({ ok: false, reason: 'redeemed' });
  });

  it('rejects email mismatch', () => {
    expect(
      validateInviteCodeRedemption({
        row,
        code: row.invite_code,
        email: 'other@example.com',
      }),
    ).toEqual({ ok: false, reason: 'email_mismatch' });
  });

  it('rejects short codes', () => {
    expect(
      validateInviteCodeRedemption({
        row,
        code: 'AB',
        email: row.email_normalized,
      }),
    ).toEqual({ ok: false, reason: 'invalid_code' });
  });

  it('rejects wrong account type when expected', () => {
    expect(
      validateInviteCodeRedemption({
        row: { ...row, account_type: 'venue' },
        code: row.invite_code,
        email: row.email_normalized,
        expectedAccountType: 'creator',
      }),
    ).toEqual({ ok: false, reason: 'wrong_account_type' });
  });

  it('accepts matching creator account type', () => {
    expect(
      validateInviteCodeRedemption({
        row: { ...row, account_type: 'creator' },
        code: row.invite_code,
        email: row.email_normalized,
        expectedAccountType: 'creator',
      }),
    ).toEqual({ ok: true });
  });
});

describe('normalizeEmailForInvite', () => {
  it('trims and lowercases', () => {
    expect(normalizeEmailForInvite('  A@B.Com ')).toBe('a@b.com');
  });
});
