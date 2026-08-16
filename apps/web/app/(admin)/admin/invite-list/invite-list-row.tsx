'use client';

import { useState } from 'react';

import { cn } from '@/lib/cn';

import { InviteRowActions } from './invite-row-actions';

interface InviteListRowProps {
  /** Row identity passed straight through to the action menu. */
  id: string;
  email: string;
  phone: string | null;
  status: string;
  source: string | null;
  inviteCode: string | null;
  inviteCodeRevokedAt: string | null;
  /**
   * The data cells (Name / Email / Type / …). The trailing action
   * cell is owned by this wrapper so the wrapper can render
   * `<InviteRowActions>` with full access to its local "deleting"
   * state — no context bridge required.
   */
  children: React.ReactNode;
}

/**
 * Client wrapper for one `<tr>` in the admin Invite List.
 *
 * # Why this exists
 *
 * Two things need to happen the instant an admin confirms a hard
 * delete:
 *
 *   1. The delete server action fires (handled by
 *      `<InviteRowActions>`).
 *   2. The row visually transitions into a "deleting" state so the
 *      table doesn't sit frozen between the success toast and the
 *      `revalidatePath` re-render. Without this, on a slow round
 *      trip an admin can briefly think "did I just delete the
 *      wrong row?" because the table hasn't updated yet.
 *
 * The page route stays a server component. The wrapper is a thin
 * client island that:
 *   - Renders the row's data cells via `{children}` (server-side,
 *     unchanged).
 *   - Renders the trailing action `<td>` itself so it can pass an
 *     `onDeletingChange` callback into `<InviteRowActions>`.
 *   - Applies a calm dim + pulse to the `<tr>` while a delete is in
 *     flight. We use Tailwind's `animate-pulse` instead of the
 *     bespoke `.skeleton-shimmer` utility because the latter paints
 *     a background-image gradient that doesn't tile cleanly over
 *     separate `<td>` cells; `animate-pulse` modulates opacity,
 *     which reads as "this row is on its way out" without fighting
 *     the table's existing chrome.
 *
 * The dim state is one-way: once a delete is fired we expect the
 * row to disappear in the next render. If the action *fails*,
 * `<InviteRowActions>` flips `onDeletingChange(false)` so the row
 * snaps back to normal and the error toast carries the explanation.
 */
export function InviteListRow({
  id,
  email,
  phone,
  status,
  source,
  inviteCode,
  inviteCodeRevokedAt,
  children,
}: InviteListRowProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <tr
      aria-busy={isDeleting || undefined}
      className={cn(
        'transition-[opacity,background-color] duration-200',
        isDeleting
          ? 'pointer-events-none animate-pulse opacity-40'
          : 'hover:bg-card/40',
      )}
    >
      {children}
      {/*
        Action cell — owned by the wrapper rather than by `children`
        so we can hand the action menu a setter that flips the row's
        "deleting" state at click time. Geometry mirrors the `Td`
        helper in `page.tsx` (`whitespace-nowrap px-3 py-3 align-
        middle sm:px-4 text-right`) so the column lines up exactly.

        # Why this cell is sticky-right
        The Actions column is pinned to the right edge of the
        scroll container so the `…` trigger stays reachable even
        when the table overflows horizontally on narrower viewports
        (≤ ~lg, where `Phone`/`SMS`/`Converted` etc. push the table
        past the container width). Without this the cell scrolled
        off-viewport and admins couldn't discover that per-row
        actions exist at all.

        `bg-card` is the opaque-bg trick that lets sticky shield
        scrolling content beneath: in dark mode `--card` ===
        `--background-elev`, in light mode they're 1% lightness
        apart — visually indistinguishable from the row, yet solid
        enough that scrolled cells don't bleed through.

        `border-l border-border/60` gives the column a quiet visual
        anchor when the table actually is scrolling — a thin hair
        rule that reads as "controls live here" without competing
        with the existing column dividers.
      */}
      <td
        className={cn(
          'sticky right-0 z-[1] whitespace-nowrap border-l border-border/60 bg-card px-3 py-3 text-right align-middle sm:px-4',
        )}
      >
        <InviteRowActions
          id={id}
          email={email}
          phone={phone}
          status={status}
          source={source}
          inviteCode={inviteCode}
          inviteCodeRevokedAt={inviteCodeRevokedAt}
          onDeletingChange={setIsDeleting}
        />
      </td>
    </tr>
  );
}
