import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { SignedDownloadResponse } from '@artistri/schemas';
import { DEFAULT_DOWNLOAD_TTL_SECONDS } from './constants';
import { getMediaBucket, getR2Client } from './r2';

interface CreateSignedDownloadArgs {
  object_key: string;
  /** Optional override for the response filename. */
  filename?: string;
  /** Optional override for TTL in seconds. */
  ttl_seconds?: number;
}

/**
 * Returns a short-lived signed URL for downloading a paid/private asset.
 *
 * The caller MUST verify the buyer has an active entitlement before calling
 * this. We deliberately do NOT do the entitlement check here so this helper
 * stays a pure storage primitive — the route handler is the policy seam.
 */
export async function createSignedDownloadUrl(
  args: CreateSignedDownloadArgs,
): Promise<SignedDownloadResponse> {
  const ttl = args.ttl_seconds ?? DEFAULT_DOWNLOAD_TTL_SECONDS;
  const client = getR2Client();
  const bucket = getMediaBucket();

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: args.object_key,
    ResponseContentDisposition: args.filename
      ? `attachment; filename="${sanitizeFilename(args.filename)}"`
      : undefined,
  });

  const url = await getSignedUrl(client, command, { expiresIn: ttl });
  return {
    download_url: url,
    expires_at: new Date(Date.now() + ttl * 1000).toISOString(),
  };
}

/**
 * Build a public CDN URL for an object stored under the public prefix.
 *
 * R2 buckets typically front public assets via a Cloudflare-mapped domain,
 * configured via `CLOUDFLARE_R2_PUBLIC_BASE_URL`. We don't sign these.
 */
export function buildPublicUrl(objectKey: string): string {
  const base = process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL;
  if (!base) {
    throw new Error('[media] CLOUDFLARE_R2_PUBLIC_BASE_URL is not set.');
  }
  return `${base.replace(/\/$/, '')}/${objectKey}`;
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 200);
}
