import type { AnalyticsAdapter } from './core';

/**
 * PostHog adapter placeholder.
 *
 * The web app should construct the real adapter using `posthog-js` (browser)
 * or `posthog-node` (server) and pass it to `setAnalyticsAdapter`. We don't
 * import posthog-js here so this package stays server-safe and bundle-light.
 *
 * Example (web/lib/analytics.ts):
 *
 *   import posthog from 'posthog-js';
 *   import { setAnalyticsAdapter } from '@artistri/analytics';
 *
 *   posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
 *     api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
 *   });
 *
 *   setAnalyticsAdapter({
 *     track: (event, props) => posthog.capture(event, props),
 *     identify: (id, traits) => posthog.identify(id, traits),
 *     reset: () => posthog.reset(),
 *   });
 */
export function createPostHogAdapterStub(): AnalyticsAdapter {
  return {
    track(event, properties) {
      if (process.env.NODE_ENV !== 'production') {
        console.info('[analytics:posthog-stub] track', event, properties);
      }
    },
    identify(userId, traits) {
      if (process.env.NODE_ENV !== 'production') {
        console.info('[analytics:posthog-stub] identify', userId, traits);
      }
    },
    reset() {
      if (process.env.NODE_ENV !== 'production') {
        console.info('[analytics:posthog-stub] reset');
      }
    },
  };
}
