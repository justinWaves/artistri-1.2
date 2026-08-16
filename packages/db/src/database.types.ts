/**
 * Placeholder Supabase database types.
 *
 * Replace this file with output of:
 *
 *     pnpm dlx supabase gen types typescript \
 *       --project-id "$SUPABASE_PROJECT_ID" \
 *       --schema public > packages/db/src/database.types.ts
 *
 * The hand-written shape below is just enough to keep the typecheck happy
 * for the queries we ship in MVP. Once the real types are generated, the
 * query files will pick up sharper inference automatically.
 */

export type Json = string | number | boolean | null | { [k: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: GenericTable;
      creators: GenericTable;
      works: GenericTable;
      media_assets: GenericTable;
      work_tags: GenericTable;
      collections: GenericTable;
      collection_works: GenericTable;
      editions: GenericTable;
      purchases: GenericTable;
      entitlements: GenericTable;
      follows: GenericTable;
      saved_works: GenericTable;
      collected_works: GenericTable;
      work_signals: GenericTable;
      journeys: GenericTable;
      journey_items: GenericTable;
      audit_logs: GenericTable;
      reports: GenericTable;
      early_invite_requests: GenericTable;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: 'user' | 'creator' | 'admin' | 'super_admin';
      invite_account_type: 'collector' | 'creator' | 'curator' | 'venue';
      invite_status:
        | 'new'
        | 'reviewed'
        | 'invited'
        | 'converted'
        | 'archived';
      creator_status:
        | 'invited'
        | 'onboarded'
        | 'curated'
        | 'identity_verified'
        | 'suspended';
      work_medium:
        | 'music'
        | 'visual_art'
        | 'film'
        | 'apparel'
        | 'writing'
        | 'sculpture'
        | 'food'
        | 'other';
      work_status:
        | 'draft'
        | 'submitted'
        | 'approved'
        | 'published'
        | 'featured'
        | 'archived'
        | 'removed';
      media_asset_type: 'image' | 'audio' | 'video' | 'document' | 'archive';
      media_visibility: 'public' | 'private' | 'paid';
      verification_status:
        | 'unverified'
        | 'curated'
        | 'identity_verified'
        | 'authorship_verified';
      purchase_status: 'pending' | 'paid' | 'refunded' | 'disputed' | 'failed';
      work_signal_type:
        | 'viewed'
        | 'dismissed'
        | 'not_interested_artist'
        | 'not_interested_type';
      journey_item_type: 'video' | 'image_text' | 'text';
    };
  };
}

export interface GenericTable {
  Row: Record<string, Json | undefined>;
  Insert: Record<string, Json | undefined>;
  Update: Record<string, Json | undefined>;
  Relationships: never[];
}
