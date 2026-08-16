/**
 * True when Postgres reports an unknown `profiles.*` column — typically migration
 * `0002_profiles_staff_identity_fields` not applied yet.
 */
export function isMissingStructuredProfileColumnsError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    (m.includes('column profiles.') && m.includes('does not exist')) ||
    (m.includes('could not find') && m.includes('profiles') && m.includes('schema'))
  );
}

/** Legacy `display_name` → split first / last (same heuristic as migration 0002). */
export function splitDisplayName(displayName: string | null | undefined): {
  firstName: string | null;
  lastName: string | null;
} {
  const raw = displayName?.trim();
  if (!raw) return { firstName: null, lastName: null };
  const parts = raw.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0]!, lastName: null };
  return { firstName: parts[0]!, lastName: parts.slice(1).join(' ') };
}
