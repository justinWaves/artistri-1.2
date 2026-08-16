import type { AnalyticsEventName, AnalyticsProperties } from './events';

export interface AnalyticsAdapter {
  track(event: AnalyticsEventName, properties?: AnalyticsProperties): void;
  identify(userId: string, traits?: AnalyticsProperties): void;
  reset(): void;
}

const noopAdapter: AnalyticsAdapter = {
  track() {},
  identify() {},
  reset() {},
};

let activeAdapter: AnalyticsAdapter = noopAdapter;

export function setAnalyticsAdapter(adapter: AnalyticsAdapter | null): void {
  activeAdapter = adapter ?? noopAdapter;
}

export function track(event: AnalyticsEventName, properties?: AnalyticsProperties): void {
  try {
    activeAdapter.track(event, properties);
  } catch (err) {
    // Analytics must never crash the product surface.
    console.warn('[analytics] track failed', err);
  }
}

export function identify(userId: string, traits?: AnalyticsProperties): void {
  try {
    activeAdapter.identify(userId, traits);
  } catch (err) {
    console.warn('[analytics] identify failed', err);
  }
}

export function reset(): void {
  try {
    activeAdapter.reset();
  } catch (err) {
    console.warn('[analytics] reset failed', err);
  }
}
