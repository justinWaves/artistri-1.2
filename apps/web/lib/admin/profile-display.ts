import type { UserRole } from '@artistri/auth';

/**
 * Display helpers for structured profile identity fields.
 */
export interface NameParts {
  firstName: string | null;
  lastName: string | null;
  email: string;
}

/** Prefer "First Last", fall back to email when names are empty. */
export function formatStaffFullName(parts: NameParts): string {
  const blob = [parts.firstName, parts.lastName].filter(Boolean).join(' ').trim();
  return blob.length > 0 ? blob : parts.email;
}

/** Prefer given first name, fall back to email local-part. */
export function formatWelcomeFirstName(parts: NameParts): string {
  const f = parts.firstName?.trim();
  if (f) return f;
  const local = parts.email.split('@')[0]?.trim();
  if (local) return local;
  return 'admin';
}

/** Human-readable platform role for admin Staff UI (matches admin shell role chip). */
export function formatStaffPlatformRoleLabel(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return 'Super admin';
    case 'admin':
      return 'Admin';
    case 'creator':
      return 'Creator';
    case 'user':
    default:
      return 'User';
  }
}
