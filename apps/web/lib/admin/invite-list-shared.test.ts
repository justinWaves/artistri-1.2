import { describe, expect, it } from 'vitest';

import {
  DEFAULT_INVITE_PAGE_SIZE,
  MAX_INVITE_PAGE_SIZE,
  parsePage,
  parsePageSize,
  resolveInviteListTotal,
} from './invite-list-shared';

describe('parsePage', () => {
  it('parses URL strings', () => {
    expect(parsePage('1')).toBe(1);
    expect(parsePage('7')).toBe(7);
  });

  it('accepts already-parsed numbers (double-parse regression, #15)', () => {
    // The page component parses `?page=` before calling
    // `listInviteRequests`, which parses again. A string-only parser
    // reset every number back to page 1 — freezing the Next button.
    expect(parsePage(2)).toBe(2);
    expect(parsePage(13)).toBe(13);
  });

  it('falls back to 1 for unusable input', () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage(null)).toBe(1);
    expect(parsePage('')).toBe(1);
    expect(parsePage('abc')).toBe(1);
    expect(parsePage('0')).toBe(1);
    expect(parsePage('-3')).toBe(1);
    expect(parsePage(0)).toBe(1);
    expect(parsePage(-2)).toBe(1);
    expect(parsePage(NaN)).toBe(1);
    expect(parsePage(Infinity)).toBe(1);
  });

  it('truncates fractional numbers', () => {
    expect(parsePage(2.9)).toBe(2);
  });
});

describe('parsePageSize', () => {
  it('parses canonical sizes from strings and numbers', () => {
    expect(parsePageSize('50')).toBe(50);
    expect(parsePageSize(50)).toBe(50);
    expect(parsePageSize(100)).toBe(100);
  });

  it('falls back to the default for unusable input', () => {
    expect(parsePageSize(undefined)).toBe(DEFAULT_INVITE_PAGE_SIZE);
    expect(parsePageSize('abc')).toBe(DEFAULT_INVITE_PAGE_SIZE);
    expect(parsePageSize(0)).toBe(DEFAULT_INVITE_PAGE_SIZE);
    expect(parsePageSize(-10)).toBe(DEFAULT_INVITE_PAGE_SIZE);
  });

  it('clamps non-canonical values to [1, MAX_INVITE_PAGE_SIZE]', () => {
    expect(parsePageSize('37')).toBe(37);
    expect(parsePageSize(37)).toBe(37);
    expect(parsePageSize('5000')).toBe(MAX_INVITE_PAGE_SIZE);
    expect(parsePageSize(5000)).toBe(MAX_INVITE_PAGE_SIZE);
  });
});

describe('resolveInviteListTotal', () => {
  const base = { estimatedTotal: 0, exactCount: null, page: 1, pageSize: 25 };

  it('passes exact counts through untouched', () => {
    expect(
      resolveInviteListTotal({
        ...base,
        useEstimate: false,
        exactCount: 51,
        rowsOnPage: 25,
      }),
    ).toEqual({ value: 51, isEstimate: false });
  });

  it('treats a missing exact count as zero', () => {
    expect(
      resolveInviteListTotal({ ...base, useEstimate: false, rowsOnPage: 0 }),
    ).toEqual({ value: 0, isEstimate: false });
  });

  it('pins the exact total on a short page even when the estimate is stale-high', () => {
    // Stale reltuples says ~15k, but page 1 only returned 12 rows —
    // 12 is the true total; the ≈ prefix must drop.
    expect(
      resolveInviteListTotal({
        ...base,
        useEstimate: true,
        estimatedTotal: 15_000,
        rowsOnPage: 12,
      }),
    ).toEqual({ value: 12, isEstimate: false });
  });

  it('pins the exact total on a short later page', () => {
    expect(
      resolveInviteListTotal({
        ...base,
        useEstimate: true,
        estimatedTotal: 15_000,
        page: 3,
        rowsOnPage: 4,
      }),
    ).toEqual({ value: 54, isEstimate: false });
  });

  it('reports exactly zero for an empty first page', () => {
    expect(
      resolveInviteListTotal({
        ...base,
        useEstimate: true,
        estimatedTotal: 15_000,
        rowsOnPage: 0,
      }),
    ).toEqual({ value: 0, isEstimate: false });
  });

  it('caps the estimate below the current offset when a later page is empty', () => {
    // Landed on page 2 (offset 25) and got nothing back → the true
    // total can't reach 25, so pageCount must collapse below page 2.
    const total = resolveInviteListTotal({
      ...base,
      useEstimate: true,
      estimatedTotal: 15_000,
      page: 2,
      rowsOnPage: 0,
    });
    expect(total).toEqual({ value: 25, isEstimate: true });
    expect(Math.ceil(total.value / base.pageSize)).toBeLessThan(2);
  });

  it('keeps the estimate on a full page, floored at the rows already seen', () => {
    expect(
      resolveInviteListTotal({
        ...base,
        useEstimate: true,
        estimatedTotal: 15_000,
        rowsOnPage: 25,
      }),
    ).toEqual({ value: 15_000, isEstimate: true });
    // Estimate of 0 with a full page in hand would be a UX lie.
    expect(
      resolveInviteListTotal({
        ...base,
        useEstimate: true,
        estimatedTotal: 0,
        page: 2,
        rowsOnPage: 25,
      }),
    ).toEqual({ value: 50, isEstimate: true });
  });
});
