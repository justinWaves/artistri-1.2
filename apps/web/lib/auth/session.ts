import 'server-only';

import type { AuthContext, UserRole } from '@artistri/types';
import { getSupabaseServer } from '../supabase/server';

/**
 * Resolves the current request's auth context: profile id, role, optional
 * creator id. Returns a default anonymous context if there's no session.
 *
 * This is intentionally chatty — it does up to two queries per call. In the
 * MVP that's fine; once we add caching, we'll memoize per-request.
 */
export async function getAuthContext(): Promise<AuthContext> {
  const anonymous: AuthContext = {
    profile_id: null,
    email: null,
    role: 'user',
    creator_id: null,
  };

  let supabase;
  try {
    supabase = await getSupabaseServer();
  } catch {
    // Supabase not configured locally yet — return anonymous so the public
    // marketing pages still render.
    return anonymous;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return anonymous;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, role')
    .eq('id', user.id)
    .maybeSingle<{ id: string; email: string | null; role: UserRole }>();

  const { data: creator } = await supabase
    .from('creators')
    .select('id')
    .eq('profile_id', user.id)
    .maybeSingle<{ id: string }>();

  return {
    profile_id: profile?.id ?? user.id,
    email: profile?.email ?? user.email ?? null,
    role: profile?.role ?? 'user',
    creator_id: creator?.id ?? null,
  };
}
