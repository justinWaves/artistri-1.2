import { S3Client } from '@aws-sdk/client-s3';

/**
 * Returns an S3-compatible client pointed at Cloudflare R2.
 *
 * Note: do NOT call this in client code or during module evaluation.
 * It must only be invoked inside server-only contexts (route handlers,
 * server actions) so credentials never leak to the browser bundle.
 */
export function getR2Client(): S3Client {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      '[media] Missing R2 credentials. Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_R2_ACCESS_KEY_ID, CLOUDFLARE_R2_SECRET_ACCESS_KEY.',
    );
  }

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
  });
}

export function getMediaBucket(): string {
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_MEDIA;
  if (!bucket) {
    throw new Error('[media] Missing CLOUDFLARE_R2_BUCKET_MEDIA.');
  }
  return bucket;
}
