export type { Database } from './database.types';
export { createBrowserSupabaseClient } from './supabase-browser';
export {
  createServerSupabaseClient,
  createServiceRoleSupabaseClient,
  type ArtistriSupabaseClient,
  type CookieAdapter,
} from './supabase-server';

export * as creatorQueries from './queries/creators';
export * as workQueries from './queries/works';
export * as collectionQueries from './queries/collections';
export * as savedQueries from './queries/saved';
export * as collectedQueries from './queries/collected';
export * as signalQueries from './queries/signals';
export * as journeyQueries from './queries/journeys';
