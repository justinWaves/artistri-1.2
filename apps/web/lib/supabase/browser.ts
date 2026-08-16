'use client';

import { createBrowserSupabaseClient } from '@artistri/db';

let cachedClient: ReturnType<typeof createBrowserSupabaseClient> | null = null;

/**
 * Returns a single shared Supabase browser client. The factory is wrapped so
 * the client is created lazily on first use and reused across renders.
 */
export function getSupabaseBrowser() {
  if (!cachedClient) {
    cachedClient = createBrowserSupabaseClient();
  }
  return cachedClient;
}
