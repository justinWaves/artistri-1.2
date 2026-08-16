'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import { createPortal } from 'react-dom';
import { Copy, Loader2, MoreHorizontal, Trash2 } from 'lucide-react';

import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';

import { IDLE_STATE } from './action-state';
import {
  archiveInvite,
  deleteInvite,
  markInviteNew,
  markInviteReviewed,
  resendInvite,
  revokeInvite,
  sendInvite,
} from './actions';
import { InviteDeleteDialog } from './invite-delete-dialog';

/** Approximate menu width — kept in sync with `w-52` (208px) below. */
const MENU_WIDTH = 208;
/** Vertical gap between the trigger and the menu. */
const MENU_OFFSET = 6;

interface InviteRowActionsProps {
  id: string;
  email: string;
  phone: string | null;
  /** Hide reviewed action when row is already past `new`. */
  status: string;
  /**
   * Attribution channel from `?source=…` on `/invite` (e.g. `qr`,
   * `business_card`). When present, the menu surfaces a small
   * "Source: …" info section and a "Copy source" helper so admins
   * can triage / move via copy-paste without adding a dedicated
   * table column.
   */
  source: string | null;
  /** Current invite code (migration 0017), if minted. */
  inviteCode: string | null;
  /** ISO timestamp when the code was revoked, if any. */
  inviteCodeRevokedAt: string | null;
  /**
   * Callback fired by the destructive flow when a hard delete is
   * submitted (`true`) or rolled back after a server error
   * (`false`). The parent `<InviteListRow>` uses this to dim the
   * `<tr>` immediately so the table never sits frozen between the
   * success toast and the `revalidatePath` re-render.
   *
   * On success we deliberately *do not* call back with `false` —
   * the row is about to disappear from the next server render, and
   * un-dimming it first would cause a flash.
   */
  onDeletingChange?: (deleting: boolean) => void;
}

/**
 * Per-row action menu for the admin Invite List.
 *
 * Renders three primary actions (mark reviewed / mark invited /
 * archive) plus copy helpers for email and phone. Designed to
 * stay compact in the row context — opens a small popover under
 * the trigger so the table layout isn't disrupted.
 *
 * # Why three separate server actions
 *
 * Each row mutation is a small, atomic POST that hits a typed
 * server action (`markInviteReviewed`, etc.). We pre-bound the
 * status in each helper so the client doesn't need to reason
 * about status enums; the action validates anyway.
 *
 * # Why no bulk select
 *
 * Out of scope for this sprint. The data layer supports it
 * (`updateInviteStatus` is per-id today, but the same pattern
 * scales to `where('id', 'in', [...])`); we just haven't built
 * the UI yet.
 */
export function InviteRowActions({
  id,
  email,
  phone,
  status,
  source,
  inviteCode,
  inviteCodeRevokedAt,
  onDeletingChange,
}: InviteRowActionsProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );
  // Destructive confirm lives in a real `<dialog>` (see
  // `InviteDeleteDialog`) rather than inline in the menu — the menu
  // is only 208px wide and the warning copy was getting clipped.
  // Opening the dialog implicitly closes the menu so focus moves
  // cleanly into the modal.
  const [deleteOpen, setDeleteOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  // Position the menu via `getBoundingClientRect` so it can render
  // with `position: fixed` and escape the table's two stacked
  // `overflow-hidden` / `overflow-x-auto` ancestors that were
  // previously clipping the absolutely-positioned menu to nothing.
  //
  // We only seed the *below-the-trigger* position here. Vertical
  // flipping (when the row is near the viewport bottom) is handled
  // by the layout effect below — it measures the menu's actual
  // height and decides whether to keep the menu below or flip it
  // above. Doing both passes here would require duplicating the
  // measurement logic without a mounted menu node.
  const positionMenu = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    // Right-align the menu to the trigger; clamp to the viewport
    // so a row at the far right of the table doesn't push the
    // menu off-screen.
    const desiredLeft = rect.right - MENU_WIDTH;
    const left = Math.max(8, Math.min(desiredLeft, window.innerWidth - MENU_WIDTH - 8));
    setCoords({ top: rect.bottom + MENU_OFFSET, left });
  }, []);

  // Vertical flip pass. Runs synchronously before paint via
  // `useLayoutEffect`, so the user never sees the menu briefly land
  // off-screen at the bottom and then jump up.
  //
  //   below room  = viewport.bottom - trigger.bottom
  //   above room  = trigger.top
  //   menu height = measured from the live DOM node
  //
  // Prefer below when it fits. If not, flip above when *that* fits.
  // If neither side has room (very small viewports / very tall
  // menus), clamp the menu against the viewport top with an 8px
  // gutter so the top of the menu is at least reachable.
  useLayoutEffect(() => {
    if (!open || !coords) return;
    const menu = menuRef.current;
    const trigger = triggerRef.current;
    if (!menu || !trigger) return;

    const menuHeight = menu.offsetHeight;
    if (menuHeight === 0) return;

    const triggerRect = trigger.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const VIEWPORT_PADDING = 8;

    const overflowsBottom =
      coords.top + menuHeight + VIEWPORT_PADDING > viewportH;
    if (!overflowsBottom) return;

    const flippedTop = triggerRect.top - menuHeight - MENU_OFFSET;
    const nextTop =
      flippedTop >= VIEWPORT_PADDING
        ? flippedTop
        : Math.max(VIEWPORT_PADDING, viewportH - menuHeight - VIEWPORT_PADDING);

    // Guard against a re-render loop: only commit when the value
    // actually changes. The dependency array includes `coords` so
    // the effect re-runs on every coords change, but the equality
    // check short-circuits steady state.
    if (nextTop !== coords.top) {
      setCoords({ top: nextTop, left: coords.left });
    }
  }, [open, coords]);

  // Recompute on open + any viewport change while open.
  // Closing on scroll keeps the implementation simple: a fixed-
  // position menu doesn't track its anchor, so following scroll
  // would require either a portal or sticky-following math we
  // don't need yet for an admin-only surface.
  useEffect(() => {
    if (!open) return;
    positionMenu();
    const onResize = () => positionMenu();
    const onScroll = () => close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, positionMenu, close]);

  // Status mutation helper. The toast wording is bound at the call
  // site because the action itself is generic — only the caller
  // knows whether this click was "Send invite" or "Restore".
  const submitWith = (
    action: (
      prev: typeof IDLE_STATE,
      formData: FormData,
    ) => Promise<typeof IDLE_STATE>,
    successMessage: string,
    opts?: { copyInviteUrl?: boolean },
  ) => {
    close();
    startTransition(async () => {
      const formData = new FormData();
      formData.set('id', id);
      const result = await action(IDLE_STATE, formData);
      if (result.status === 'success') {
        toast.success(result.message ?? successMessage);
        if (opts?.copyInviteUrl && result.inviteUrl) {
          try {
            await navigator.clipboard.writeText(result.inviteUrl);
            toast.copy('Invite link copied');
          } catch {
            // Non-fatal — code still minted; admin can copy from menu.
          }
        }
      } else {
        toast.error(result.message ?? 'Status update failed.');
      }
    });
  };

  const copy = async (value: string, label: string) => {
    close();
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      toast.error('Clipboard unavailable in this browser.');
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      toast.copy(`${label} copied`);
    } catch {
      toast.error('Could not copy to clipboard.');
    }
  };

  /**
   * Delete handler invoked from `<InviteDeleteDialog>` after the
   * admin confirms. Two side effects fire before the round-trip:
   *
   *   1. The dialog closes (it's a one-shot — re-arming requires a
   *      fresh menu interaction).
   *   2. `onDeletingChange(true)` flips the parent `<tr>` into the
   *      dim/pulse state so the table reflects the intent instantly,
   *      even if the server + revalidation are slow.
   *
   * On success the row will disappear in the next render, so we
   * leave the "deleting" flag set — un-flipping it would briefly
   * un-dim a row that's already on its way out. On failure we roll
   * the flag back so the row snaps to normal and the error toast
   * carries the explanation.
   */
  const submitDelete = () => {
    setDeleteOpen(false);
    onDeletingChange?.(true);
    startTransition(async () => {
      const formData = new FormData();
      formData.set('id', id);
      const result = await deleteInvite(IDLE_STATE, formData);
      if (result.status === 'success') {
        toast.success('Invite deleted');
      } else {
        onDeletingChange?.(false);
        toast.error(result.message ?? 'Could not delete invite.');
      }
    });
  };

  return (
    <div className="relative inline-block text-left">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors',
          'hover:border-border-strong hover:text-foreground dark:border-border-clay/50',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        {isPending ? (
          <Loader2 size={14} className="animate-spin" aria-hidden />
        ) : (
          <MoreHorizontal size={14} strokeWidth={1.75} aria-hidden />
        )}
        <span className="sr-only">Row actions</span>
      </button>

      {open && coords && typeof document !== 'undefined'
        ? (createPortal(
            // Portal the popover to <body> so it escapes the sticky
            // Actions `<td>` (which is `position: sticky z-[1]` so
            // it stays visible during horizontal scroll). The sticky
            // cell creates a stacking context that traps any
            // `z-50` child below the *next row's* sticky cell — the
            // visible symptom was the row-below's `…` trigger
            // bleeding through the menu. A portal detaches the menu
            // from that context entirely.
            <>
              {/* Click-away catcher. Below the menu in z-order. */}
              <button
                type="button"
                aria-label="Close menu"
                tabIndex={-1}
                onClick={close}
                className="fixed inset-0 z-40 cursor-default"
              />

              <div
                ref={menuRef}
                role="menu"
                style={{
                  top: coords.top,
                  left: coords.left,
                  width: MENU_WIDTH,
                }}
                className={cn(
                  'fixed z-50 overflow-hidden rounded-md border border-border bg-background py-1 shadow-lg',
                  'dark:border-border-clay/50 dark:bg-background',
                )}
              >
            {/*
              Status actions — every non-current status is reachable.
              Reverts (e.g. invited → new) are intentionally allowed:
              admins make mistakes, and the DB trigger preserves the
              historical `reviewed_at` / `invited_at` / `archived_at`
              markers so the lifecycle audit trail stays intact.

              `converted` is deliberately not exposed as a manual
              action — that state belongs to the future signup
              converter, not to admin override.
            */}
            <MenuSection label="Set status" />
            {status !== 'new' ? (
              <MenuItem
                onClick={() =>
                  submitWith(
                    markInviteNew,
                    status === 'archived'
                      ? 'Invite restored'
                      : 'Marked as new',
                  )
                }
              >
                {status === 'archived' ? 'Restore (mark new)' : 'Mark new'}
              </MenuItem>
            ) : null}
            {status !== 'reviewed' && status !== 'invited' && status !== 'converted' ? (
              <MenuItem
                onClick={() =>
                  submitWith(markInviteReviewed, 'Marked as reviewed')
                }
              >
                Mark reviewed
              </MenuItem>
            ) : null}

            <MenuDivider />
            <MenuSection label="Invite code" />
            {status !== 'converted' ? (
              <MenuItem
                onClick={() =>
                  submitWith(
                    inviteCode && !inviteCodeRevokedAt ? resendInvite : sendInvite,
                    inviteCode ? 'Invite re-issued' : 'Invite ready',
                    { copyInviteUrl: true },
                  )
                }
              >
                {inviteCode && !inviteCodeRevokedAt
                  ? 'Resend invite (new code)'
                  : inviteCodeRevokedAt
                    ? 'Re-issue invite'
                    : 'Send invite'}
              </MenuItem>
            ) : null}
            {inviteCode && !inviteCodeRevokedAt ? (
              <>
                <MenuItem
                  onClick={() => {
                    const origin =
                      typeof window !== 'undefined'
                        ? window.location.origin
                        : '';
                    copy(
                      `${origin}/signup?invite=${encodeURIComponent(inviteCode)}`,
                      'Invite link',
                    );
                  }}
                >
                  <Copy size={12} strokeWidth={1.75} aria-hidden /> Copy invite link
                </MenuItem>
                <MenuItem onClick={() => copy(inviteCode, 'Invite code')}>
                  <Copy size={12} strokeWidth={1.75} aria-hidden /> Copy invite code
                </MenuItem>
                <MenuItem
                  onClick={() => submitWith(revokeInvite, 'Invite revoked')}
                >
                  Revoke invite
                </MenuItem>
              </>
            ) : null}

            {status !== 'archived' ? (
              <>
                <MenuDivider />
                <MenuItem
                  onClick={() => submitWith(archiveInvite, 'Invite archived')}
                >
                  Archive
                </MenuItem>
              </>
            ) : null}

            <MenuDivider />

            <MenuItem onClick={() => copy(email, 'Email')}>
              <Copy size={12} strokeWidth={1.75} aria-hidden /> Copy email
            </MenuItem>

            {phone ? (
              <MenuItem onClick={() => copy(phone, 'Phone')}>
                <Copy size={12} strokeWidth={1.75} aria-hidden /> Copy phone
              </MenuItem>
            ) : null}

            {/* Attribution surfacing — only when the row carries a
                source. Snake_case → "Business card" for legibility. */}
            {source ? (
              <>
                <MenuDivider />
                <div className="px-3 pb-1 pt-1.5">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-muted-foreground/80">
                    Source
                  </p>
                  <p className="mt-0.5 text-sm text-foreground">
                    {formatSourceLabel(source)}
                  </p>
                </div>
                <MenuItem onClick={() => copy(source, 'Source')}>
                  <Copy size={12} strokeWidth={1.75} aria-hidden /> Copy source
                </MenuItem>
              </>
            ) : null}

            {/*
              Note (2026-05-14): an earlier iteration of this menu
              also surfaced the row's consent timestamps and legal-
              doc versions (Contact / SMS / Terms / Privacy). That
              block was removed because the menu is verbs-only by
              design and the consent receipt is reference data the
              admin never actually reads before working a row. The
              underlying DB columns (`consent_contact_at`,
              `consent_sms_at`, `terms_version`, `privacy_version`)
              are still written on every submission — the legal
              record lives in the DB, not the UI. If we ever need to
              audit a specific lead, a SQL query or a future row-
              detail drawer is the right tool.
            */}

            {/*
              Destructive zone. Hard delete is the last item and
              always opens a modal dialog — the row-action menu is
              208px wide and any inline confirmation copy worth
              reading at this severity level gets clipped. The
              trash icon + destructive colour keep the weight loud
              enough that a stray click is obviously different from
              "Archive".
            */}
            <MenuDivider />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                setDeleteOpen(true);
              }}
              className={cn(
                'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors',
                'text-destructive hover:bg-destructive/10 focus-visible:bg-destructive/10 focus-visible:outline-none',
              )}
            >
              <Trash2 size={12} strokeWidth={1.75} aria-hidden />
              Delete invite
            </button>
          </div>
            </>,
            document.body,
            // Cast to `any` because the monorepo has two copies of
            // `@types/react` (v18 from mobile/RN, v19 from web/ui).
            // TS resolves the JSX child slot through one copy and
            // `createPortal`'s return type through the other, so the
            // resulting `ReactPortal` types are nominally distinct
            // even though they're structurally identical at runtime.
            // A dedupe via `pnpm.overrides` is the proper long-term
            // fix; until then this is the least-surface workaround.
          ) as any)
        : null}

      <InviteDeleteDialog
        open={deleteOpen}
        email={email}
        busy={isPending}
        onConfirm={submitDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}

/**
 * snake_case → "Sentence case" for the action-menu source label.
 * Defensive against unknown values: any string is rendered, the
 * underscore-split + capitalize step just cosmeticises known ones.
 */
function formatSourceLabel(source: string): string {
  const cleaned = source.trim();
  if (!cleaned) return '';
  const words = cleaned.split(/[_\s-]+/).filter(Boolean);
  if (words.length === 0) return cleaned;
  return words
    .map((word, index) => {
      if (!word) return '';
      const lower = word.toLowerCase();
      if (index === 0) {
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return lower;
    })
    .join(' ');
}

/* -------------------- Menu primitives -------------------- */

function MenuItem({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-none"
    >
      {children}
    </button>
  );
}

function MenuDivider() {
  return <div role="separator" className="my-1 h-px bg-border/60" />;
}

function MenuSection({ label }: { label: string }) {
  return (
    <div className="px-3 pb-1 pt-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-muted-foreground/80">
      {label}
    </div>
  );
}

