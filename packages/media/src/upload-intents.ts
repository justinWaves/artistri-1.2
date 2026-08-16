import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { UploadIntentRequest, UploadIntentResponse } from '@artistri/schemas';
import {
  DEFAULT_UPLOAD_INTENT_TTL_SECONDS,
  MAX_UPLOAD_BYTES_BY_TYPE,
  MEDIA_PREFIXES,
  type MediaPrefix,
} from './constants';
import { getMediaBucket, getR2Client } from './r2';

interface CreateUploadIntentArgs extends UploadIntentRequest {
  /** The creator initiating the upload. Used as a key prefix for tenancy. */
  creator_id: string;
  /** Pre-allocated asset id (we generate it server-side, store DB row, then sign). */
  asset_id: string;
}

/**
 * Returns a signed PUT URL for direct-to-R2 upload.
 *
 * MVP TODO:
 *   - Persist a `media_assets` row with object_key + visibility before signing.
 *   - Verify the caller has rights to upload for this creator/work via RLS.
 *   - For video assets, route through Cloudflare Stream instead of R2.
 *   - Add a virus / mime sniff step on the worker side post-upload.
 */
export async function createUploadIntent(
  args: CreateUploadIntentArgs,
): Promise<UploadIntentResponse> {
  const maxBytes = MAX_UPLOAD_BYTES_BY_TYPE[args.asset_type] ?? 0;
  if (maxBytes === 0) {
    throw new Error(
      `[media] asset_type "${args.asset_type}" is not allowed for direct R2 upload.`,
    );
  }
  if (args.byte_size > maxBytes) {
    throw new Error(
      `[media] file too large for ${args.asset_type}: ${args.byte_size} > ${maxBytes}`,
    );
  }

  const prefixKey: MediaPrefix =
    args.visibility === 'public' ? 'public' : args.visibility === 'paid' ? 'paid' : 'private';
  const objectKey = buildObjectKey({
    prefix: MEDIA_PREFIXES[prefixKey],
    creatorId: args.creator_id,
    workId: args.work_id ?? null,
    assetId: args.asset_id,
    filename: args.filename,
  });

  const client = getR2Client();
  const bucket = getMediaBucket();

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: args.mime_type,
    ContentLength: args.byte_size,
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: DEFAULT_UPLOAD_INTENT_TTL_SECONDS,
  });

  const expiresAt = new Date(Date.now() + DEFAULT_UPLOAD_INTENT_TTL_SECONDS * 1000).toISOString();

  return {
    asset_id: args.asset_id,
    upload_url: uploadUrl,
    method: 'PUT',
    headers: { 'Content-Type': args.mime_type },
    object_key: objectKey,
    expires_at: expiresAt,
  };
}

function buildObjectKey(args: {
  prefix: string;
  creatorId: string;
  workId: string | null;
  assetId: string;
  filename: string;
}): string {
  const safeName = args.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 200);
  const workSegment = args.workId ? `works/${args.workId}` : 'orphan';
  return `${args.prefix}/creators/${args.creatorId}/${workSegment}/${args.assetId}/${safeName}`;
}
