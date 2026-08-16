/**
 * @artistri/api
 *
 * Shared types and helpers for HTTP routes. The web app owns the route
 * handlers themselves; this package provides:
 *   - request/response shapes (re-exported from @artistri/schemas)
 *   - a tiny typed fetch helper (`apiFetch`) for client components
 *   - a typed JSON response helper (`json`) for route handlers
 */

export * from './client';
export * from './server';

export type {
  UploadIntentRequest,
  UploadIntentResponse,
  SignedDownloadRequest,
  SignedDownloadResponse,
  CheckoutRequest,
  CheckoutResponse,
} from '@artistri/schemas';
