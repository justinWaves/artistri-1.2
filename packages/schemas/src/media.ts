import { z } from 'zod';
import { MediaAssetTypeEnum, MediaVisibilityEnum } from './enums';

export const MediaAssetSchema = z.object({
  id: z.string().uuid(),
  creator_id: z.string().uuid(),
  work_id: z.string().uuid().nullable().optional(),
  asset_type: MediaAssetTypeEnum,
  visibility: MediaVisibilityEnum.default('private'),
  storage_provider: z.string().default('cloudflare_r2'),
  bucket: z.string().nullable().optional(),
  object_key: z.string().min(1),
  public_url: z.string().url().nullable().optional(),
  mime_type: z.string().nullable().optional(),
  file_size_bytes: z.number().int().nonnegative().nullable().optional(),
  duration_seconds: z.number().int().nonnegative().nullable().optional(),
  width: z.number().int().nonnegative().nullable().optional(),
  height: z.number().int().nonnegative().nullable().optional(),
  alt_text: z.string().max(500).nullable().optional(),
  sort_order: z.number().int().default(0),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export type MediaAsset = z.infer<typeof MediaAssetSchema>;

/** Request shape for `/api/media/upload-intent`. */
export const UploadIntentRequestSchema = z.object({
  work_id: z.string().uuid().nullable().optional(),
  asset_type: MediaAssetTypeEnum,
  filename: z.string().min(1).max(255),
  mime_type: z.string().min(1).max(127),
  visibility: MediaVisibilityEnum.default('private'),
  byte_size: z.number().int().positive().max(2_000_000_000),
});
export type UploadIntentRequest = z.infer<typeof UploadIntentRequestSchema>;

export const UploadIntentResponseSchema = z.object({
  asset_id: z.string().uuid(),
  upload_url: z.string().url(),
  method: z.enum(['PUT', 'POST']).default('PUT'),
  headers: z.record(z.string()).default({}),
  object_key: z.string(),
  expires_at: z.string().datetime(),
});
export type UploadIntentResponse = z.infer<typeof UploadIntentResponseSchema>;

/** Request/response shapes for `/api/media/signed-download`. */
export const SignedDownloadRequestSchema = z.object({
  asset_id: z.string().uuid(),
});
export type SignedDownloadRequest = z.infer<typeof SignedDownloadRequestSchema>;

export const SignedDownloadResponseSchema = z.object({
  download_url: z.string().url(),
  expires_at: z.string().datetime(),
});
export type SignedDownloadResponse = z.infer<typeof SignedDownloadResponseSchema>;
