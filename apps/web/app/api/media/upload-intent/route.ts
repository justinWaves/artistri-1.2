import { randomUUID } from 'node:crypto';
import { json, jsonError, parseJsonBody } from '@artistri/api/server';
import { createUploadIntent } from '@artistri/media';
import { UploadIntentRequestSchema } from '@artistri/schemas';
import { getAuthContext } from '@/lib/auth/session';
import { isUploadIntentAllowedType } from '@/lib/media/upload-intent';
import { getSupabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * POST /api/media/upload-intent
 *
 * Returns a signed PUT URL for a direct-to-R2 upload.
 *
 * Flow:
 *   1. Verify the caller is an authenticated creator. The creator
 *      id is read from `auth.creator_id` (the request-scoped
 *      Supabase client + `creators` lookup) so RLS still applies.
 *   2. Allocate an `asset_id`, insert a placeholder `media_assets`
 *      row with the chosen `object_key` and `visibility='private'`
 *      (we flip to `public` in `attachCover` after the browser PUT
 *      completes).
 *   3. Sign a PUT URL via `createUploadIntent`.
 *   4. Return `{ asset_id, upload_url, object_key, … }` to the
 *      browser which then PUTs the file directly.
 *
 * Allowed asset types: `image` (cover) and `audio` (music snippet).
 * Video stays blocked until Cloudflare Stream lands.
 */
export async function POST(request: Request) {
  if (!process.env.CLOUDFLARE_R2_BUCKET_MEDIA) {
    return jsonError('R2 is not configured. Set CLOUDFLARE_* env vars.', 503);
  }

  const auth = await getAuthContext();
  if (!auth.profile_id) return jsonError('Sign in required.', 401);
  if (!auth.creator_id) return jsonError('Create a creator profile first.', 403);

  const parsed = await parseJsonBody(request, UploadIntentRequestSchema);
  if (!parsed.ok) return parsed.response;

  if (!isUploadIntentAllowedType(parsed.data.asset_type)) {
    return jsonError(
      'Only image and audio uploads are supported in this surface.',
      400,
    );
  }

  const supabase = await getSupabaseServer();
  const asset_id = randomUUID();

  // Insert a placeholder row first so RLS owns the trust boundary.
  // The object_key is finalised by createUploadIntent below, so
  // we patch it back after signing.
  const { error: insertError } = await supabase
    .from('media_assets')
    .insert({
      id: asset_id,
      creator_id: auth.creator_id,
      work_id: parsed.data.work_id ?? null,
      asset_type: parsed.data.asset_type,
      visibility: 'private',
      object_key: `pending/${asset_id}`,
      mime_type: parsed.data.mime_type,
      file_size_bytes: parsed.data.byte_size,
    } as never);
  if (insertError) return jsonError(insertError.message, 500);

  let intent;
  try {
    intent = await createUploadIntent({
      ...parsed.data,
      visibility: parsed.data.visibility ?? 'private',
      creator_id: auth.creator_id,
      asset_id,
    });
  } catch (error) {
    // Rollback the placeholder row so we don't accumulate orphans.
    await supabase.from('media_assets').delete().eq('id', asset_id);
    const message = error instanceof Error ? error.message : 'Failed to sign upload URL.';
    return jsonError(message, 500);
  }

  // Patch the real object_key in.
  const { error: updateError } = await supabase
    .from('media_assets')
    .update({ object_key: intent.object_key } as never)
    .eq('id', asset_id);
  if (updateError) {
    await supabase.from('media_assets').delete().eq('id', asset_id);
    return jsonError(updateError.message, 500);
  }

  return json(intent, { status: 200 });
}
