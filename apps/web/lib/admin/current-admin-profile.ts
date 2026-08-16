/**
 * Structured identity for admin chrome — shared between Server and Client modules.
 * (Avoid importing `lib/auth/admin-profile.ts` from `'use client'` files —
 * that module is `server-only`.)
 */
export interface CurrentAdminProfile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  title: string | null;
  /** ISO `YYYY-MM-DD` when present. */
  birthday: string | null;
  phone: string | null;
  avatarUrl: string | null;
}
