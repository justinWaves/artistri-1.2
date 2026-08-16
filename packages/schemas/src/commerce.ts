import { z } from 'zod';
import { PurchaseStatusEnum } from './enums';

export const EditionSchema = z.object({
  id: z.string().uuid(),
  work_id: z.string().uuid(),
  title: z.string().min(1).max(160),
  description: z.string().max(2000).nullable().optional(),
  price_cents: z.number().int().nonnegative(),
  currency: z.string().length(3).default('usd'),
  quantity_total: z.number().int().nonnegative().nullable().optional(),
  quantity_sold: z.number().int().nonnegative().default(0),
  includes_download: z.boolean().default(true),
  is_active: z.boolean().default(false),
  stripe_price_id: z.string().nullable().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type Edition = z.infer<typeof EditionSchema>;

export const EditionDraftInputSchema = z.object({
  title: z.string().min(1).max(160),
  description: z.string().max(2000).optional(),
  price_cents: z.number().int().nonnegative(),
  currency: z.string().length(3).default('usd'),
  quantity_total: z.number().int().positive().optional(),
  includes_download: z.boolean().default(true),
});
export type EditionDraftInput = z.infer<typeof EditionDraftInputSchema>;

export const PurchaseSchema = z.object({
  id: z.string().uuid(),
  buyer_profile_id: z.string().uuid(),
  work_id: z.string().uuid(),
  edition_id: z.string().uuid(),
  creator_id: z.string().uuid(),
  status: PurchaseStatusEnum.default('pending'),
  amount_cents: z.number().int().nonnegative(),
  currency: z.string().length(3).default('usd'),
  stripe_checkout_session_id: z.string().nullable().optional(),
  stripe_payment_intent_id: z.string().nullable().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type Purchase = z.infer<typeof PurchaseSchema>;

export const EntitlementSchema = z.object({
  id: z.string().uuid(),
  purchase_id: z.string().uuid(),
  profile_id: z.string().uuid(),
  work_id: z.string().uuid(),
  edition_id: z.string().uuid(),
  download_limit: z.number().int().nonnegative().default(5),
  download_count: z.number().int().nonnegative().default(0),
  expires_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type Entitlement = z.infer<typeof EntitlementSchema>;

/** Request body for `/api/stripe/checkout`. */
export const CheckoutRequestSchema = z.object({
  edition_id: z.string().uuid(),
  return_url: z.string().url().optional(),
});
export type CheckoutRequest = z.infer<typeof CheckoutRequestSchema>;

export const CheckoutResponseSchema = z.object({
  checkout_url: z.string().url(),
  session_id: z.string(),
});
export type CheckoutResponse = z.infer<typeof CheckoutResponseSchema>;
