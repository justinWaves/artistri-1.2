'use client';

import * as React from 'react';

/**
 * Shared pending state for the Invite List's URL-driven navigations.
 *
 * # Why this exists
 *
 * Route-level `loading.tsx` only mounts on *segment* navigations —
 * paginating or filtering this page changes search params on the
 * same segment, so Next.js keeps the old server render on screen
 * until the new one streams in. On a slow round trip that reads as
 * "the Next button does nothing for a second".
 *
 * The toolbar and the pagination footer each used their own
 * `useTransition`, so neither's pending flag could drive feedback
 * around the *table* they both re-render. This context hoists one
 * transition above all three: the controls start their
 * `router.push/replace` inside it, and `InviteListTablePending`
 * swaps the stale table for the skeleton shimmer while any of those
 * navigations is in flight.
 */
interface InviteListPendingContextValue {
  isPending: boolean;
  startNavigation: React.TransitionStartFunction;
}

const InviteListPendingContext =
  React.createContext<InviteListPendingContextValue | null>(null);

export function InviteListPendingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isPending, startNavigation] = React.useTransition();
  const value = React.useMemo<InviteListPendingContextValue>(
    () => ({ isPending, startNavigation }),
    [isPending, startNavigation],
  );
  return (
    <InviteListPendingContext.Provider value={value}>
      {children}
    </InviteListPendingContext.Provider>
  );
}

/**
 * Read the shared pending flag + transition starter. Throws outside
 * `<InviteListPendingProvider>` to surface integration bugs loudly.
 */
export function useInviteListNavigation(): InviteListPendingContextValue {
  const ctx = React.useContext(InviteListPendingContext);
  if (!ctx) {
    throw new Error(
      'useInviteListNavigation must be used inside <InviteListPendingProvider>.',
    );
  }
  return ctx;
}

/**
 * Swaps the server-rendered table for the skeleton while a
 * pagination / filter navigation is pending. `skeleton` is passed
 * as an element from the server component so the shimmer stays
 * server-rendered and can size its row count to the outgoing page.
 */
export function InviteListTablePending({
  children,
  skeleton,
}: {
  children: React.ReactNode;
  skeleton: React.ReactNode;
}) {
  const { isPending } = useInviteListNavigation();
  if (!isPending) return <>{children}</>;
  return (
    <div role="status" aria-busy="true" aria-label="Loading invites">
      {skeleton}
    </div>
  );
}
