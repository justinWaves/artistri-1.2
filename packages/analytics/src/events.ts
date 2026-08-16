/**
 * Canonical Artistrí analytics events.
 *
 * Event taxonomy is intentionally narrow. We measure attention to *works*,
 * not vanity engagement. Add events here before instrumenting them.
 */

export const AnalyticsEvent = {
  // Discovery surface
  HomeViewed: 'home_viewed',
  DiscoveryViewed: 'discovery_viewed',
  CollectionViewed: 'collection_viewed',

  // Work surface
  WorkViewed: 'work_viewed',
  WorkStoryRead: 'work_story_read',
  WorkProcessOpened: 'work_process_opened',
  WorkSaved: 'work_saved',
  WorkShared: 'work_shared',

  // Creator surface
  CreatorViewed: 'creator_viewed',
  CreatorFollowed: 'creator_followed',

  // Creator portal
  CreatorOnboardingStarted: 'creator_onboarding_started',
  CreatorOnboardingCompleted: 'creator_onboarding_completed',
  WorkDraftCreated: 'work_draft_created',
  WorkSubmitted: 'work_submitted',

  // Commerce
  PurchaseStarted: 'purchase_started',
  PurchaseCompleted: 'purchase_completed',
  DownloadAccessed: 'download_accessed',

  // Admin
  AdminApprovedCreator: 'admin_approved_creator',
  AdminApprovedWork: 'admin_approved_work',
  AdminFeaturedWork: 'admin_featured_work',
} as const;

export type AnalyticsEventName = (typeof AnalyticsEvent)[keyof typeof AnalyticsEvent];

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;
