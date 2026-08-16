import { InviteListSkeleton } from './invite-list-skeleton';

/**
 * Route-level loading UI for `/admin/invite-list`.
 *
 * Next.js mounts this between navigations to this segment and the
 * server component resolving its data. Because we live inside the
 * `(admin)` route group, the admin shell (sidebar, identity card,
 * top chrome) stays mounted — only the main content area swaps to
 * the skeleton.
 *
 * Co-located `<InviteListSkeleton />` mirrors the real page
 * geometry so there is no jump on data resolve. See
 * `./invite-list-skeleton.tsx` for the layout-preservation
 * rationale.
 */
export default function InviteListLoading() {
  return <InviteListSkeleton />;
}
