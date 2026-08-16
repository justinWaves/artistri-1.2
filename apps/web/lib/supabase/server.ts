import 'server-only';

import { cookies } from 'next/headers';
import {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
} from '@artistri/db';

/**
 * Returns a Supabase client bound to the current request's cookies. Uses
 * the signed-in user's RLS context; safe to use in Server Components,
 * Route Handlers, and Server Actions.
 */
export async function getSupabaseServer() {
  const cookieStore = await cookies();
  return createServerSupabaseClient({
    getAll: () =>
      cookieStore.getAll().map(({ name, value }) => ({ name, value })),
    setAll: (toSet) => {
      // In Server Components this throws (read-only). The shared adapter
      // already swallows the error; we re-attempt here so Route Handlers
      // and Actions DO persist updates.
      for (const { name, value, options } of toSet) {
        cookieStore.set({ name, value, ...(options ?? {}) });
      }
    },
  });
}

/**
 * Service-role client. Use only in trusted server-side flows (webhooks,
 * cron). Never pass values from this client to a client component without
 * a deliberate redaction step.
 */
export function getSupabaseServiceRole() {
  return createServiceRoleSupabaseClient();
}
