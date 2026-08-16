import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

/**
 * The Supabase client type used across the codebase. Pinned to whatever
 * `createServerClient<Database>` actually returns so that newer versions of
 * `@supabase/supabase-js` (which add generic parameters from time to time)
 * don't drift away from the type used by query helpers.
 */
export type ArtistriSupabaseClient = ReturnType<typeof createServerClient<Database>>;

/**
 * Cookie adapter contract — the web app provides this from `next/headers`.
 * We keep the package framework-agnostic by accepting the adapter as a param.
 */
export interface CookieAdapter {
  getAll(): Array<{ name: string; value: string }>;
  setAll(
    cookies: Array<{ name: string; value: string; options?: Record<string, unknown> }>,
  ): void;
}

/**
 * Server-side Supabase client for App Router server components, route
 * handlers, and server actions. Honors RLS for the signed-in user.
 *
 * Note: `setAll` may throw inside Server Components — that's expected; the
 * web app's wrapper should swallow the error there and only persist cookies
 * from Server Actions / Route Handlers.
 */
export function createServerSupabaseClient(cookies: CookieAdapter) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      '[db] Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll: () => cookies.getAll(),
      setAll: (toSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) => {
        try {
          cookies.setAll(toSet);
        } catch {
          // Swallow: in RSC the cookie store is read-only.
        }
      },
    },
  });
}

/**
 * Service-role Supabase client. NEVER expose to the browser.
 *
 * Use only in trusted server contexts (cron jobs, Stripe webhooks, admin
 * one-off scripts). Bypasses RLS — every call must enforce its own checks.
 */
export function createServiceRoleSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      '[db] Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
    );
  }

  return createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
