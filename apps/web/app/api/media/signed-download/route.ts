import { json, jsonError, parseJsonBody } from '@artistri/api/server';
import { SignedDownloadRequestSchema } from '@artistri/schemas';
import { getAuthContext } from '@/lib/auth/session';
// import { createSignedDownloadUrl } from '@artistri/media';

export const dynamic = 'force-dynamic';

/**
 * POST /api/media/signed-download
 *
 * Returns a short-lived URL for a paid asset.
 *
 * MVP TODO:
 *   1. Verify the caller has an active `entitlements` row for the asset's
 *      work + edition. Increment `download_count`. Refuse if expired or
 *      `download_count >= download_limit`.
 *   2. Look up `media_assets.object_key` by id.
 *   3. Call `createSignedDownloadUrl` with that key and a friendly filename.
 *   4. Emit a `DownloadAccessed` analytics event server-side.
 */
export async function POST(request: Request) {
  if (!process.env.CLOUDFLARE_R2_BUCKET_MEDIA) {
    return jsonError('R2 is not configured.', 503);
  }
  const auth = await getAuthContext();
  if (!auth.profile_id) return jsonError('Sign in required.', 401);

  const parsed = await parseJsonBody(request, SignedDownloadRequestSchema);
  if (!parsed.ok) return parsed.response;

  return json(
    {
      todo: 'wire entitlement check + createSignedDownloadUrl',
      asset_id: parsed.data.asset_id,
      profile_id: auth.profile_id,
    },
    { status: 501 },
  );
}
