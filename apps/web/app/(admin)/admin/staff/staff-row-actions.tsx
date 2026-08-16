'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  KeyRound,
  MoreHorizontal,
  Pencil,
  Shield,
  Trash2,
} from 'lucide-react';

import { cn } from '@/lib/cn';

import type { StaffRowPanel } from './staff-page-client-types';

/** Approximate menu width — kept in sync with the `width` style below. */
const MENU_WIDTH = 224;
/** Vertical gap between the trigger and the menu. */
const MENU_OFFSET = 6;

interface StaffRowActionsProps {
  /**
   * `true` when the row belongs to the viewer. We hide `Remove
   * admin` in this case — admins can't remove themselves — and
   * still allow `Edit profile` / `Rotate password` so an admin can
   * manage their own surface without leaving the page.
   */
  isSelf: boolean;
  /** Viewer can edit this row's profile (self OR roster manager). */
  canEditProfile: boolean;
  /** Viewer can rotate this row's password (self OR roster manager). */
  canRotatePassword: boolean;
  /** Viewer can manage platform roster (super admins). */
  viewerCanManageRoster: boolean;
  /**
   * Open the corresponding inline panel below the row. The panel
   * UI is owned by `<StaffRow>` so this component stays focused on
   * the menu surface.
   */
  onSelectPanel: (panel: StaffRowPanel) => void;
}

/**
 * Per-row action menu for the admin Staff List.
 *
 * # Why a consolidated menu (vs the prior 4-button cluster)
 *
 * The previous design rendered four inline buttons (Edit /
 * Password / Role / Remove) in the Actions cell. At narrow widths
 * the cluster wrapped to two rows and pushed the row's other
 * columns around; at wide widths it took up far more horizontal
 * real estate than the actions warranted given how often they're
 * used. Consolidating into a `…` trigger mirrors the Invite List
 * pattern and keeps the row geometry stable across breakpoints.
 *
 * # Behaviour mirrors `<InviteRowActions>`
 *
 *   - `position: fixed` menu so the absolutely-positioned popover
 *     escapes the two stacked `overflow-hidden` / `overflow-x-auto`
 *     ancestors that would otherwise clip it.
 *   - `useLayoutEffect` flips the menu above the trigger when it
 *     would overflow the viewport bottom — important for rows near
 *     the bottom of a long staff list.
 *   - Scroll closes the menu (fixed positioning doesn't track its
 *     anchor; closing is simpler than re-positioning on scroll for
 *     an admin-only surface).
 *
 * The two implementations are *intentionally* duplicated — a
 * shared primitive is appealing but invite-row-actions is already
 * shipped and tested, and refactoring it would be needless risk.
 * If a third surface adopts this pattern we should extract a
 * `useActionMenu` hook + `<ActionMenuPanel>` primitive.
 */
export function StaffRowActions({
  isSelf,
  canEditProfile,
  canRotatePassword,
  viewerCanManageRoster,
  onSelectPanel,
}: StaffRowActionsProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const positionMenu = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const desiredLeft = rect.right - MENU_WIDTH;
    const left = Math.max(
      8,
      Math.min(desiredLeft, window.innerWidth - MENU_WIDTH - 8),
    );
    setCoords({ top: rect.bottom + MENU_OFFSET, left });
  }, []);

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

  // Flip above the trigger if the menu would overflow the viewport
  // bottom. Synchronous via `useLayoutEffect` so the corrected
  // position lands in the same frame as the initial open — no
  // visible jump from "below" → "above".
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

    if (nextTop !== coords.top) {
      setCoords({ top: nextTop, left: coords.left });
    }
  }, [open, coords]);

  const handleSelect = (panel: StaffRowPanel) => {
    close();
    onSelectPanel(panel);
  };

  // If the viewer has zero available actions on this row, render
  // nothing. This keeps the cell visually empty rather than
  // showing a disabled trigger that opens an empty menu — common
  // for non-super-admin viewers looking at another admin's row.
  const showEdit = canEditProfile;
  const showPassword = canRotatePassword;
  const showRole = viewerCanManageRoster;
  const showRemove = viewerCanManageRoster && !isSelf;
  const hasAnyAction = showEdit || showPassword || showRole || showRemove;

  if (!hasAnyAction) {
    return (
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground/70">
        —
      </span>
    );
  }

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
        <MoreHorizontal size={14} strokeWidth={1.75} aria-hidden />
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
                {showEdit ? (
                  <MenuItem icon={Pencil} onClick={() => handleSelect('edit')}>
                    Edit profile
                  </MenuItem>
                ) : null}
                {showPassword ? (
                  <MenuItem
                    icon={KeyRound}
                    onClick={() => handleSelect('password')}
                  >
                    Rotate password
                  </MenuItem>
                ) : null}
                {showRole ? (
                  <MenuItem icon={Shield} onClick={() => handleSelect('role')}>
                    Change role
                  </MenuItem>
                ) : null}

                {showRemove ? (
                  <>
                    <MenuDivider />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect('remove')}
                      className={cn(
                        'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors',
                        'text-destructive hover:bg-destructive/10 focus-visible:bg-destructive/10 focus-visible:outline-none',
                      )}
                    >
                      <Trash2 size={12} strokeWidth={1.75} aria-hidden />
                      Remove admin
                    </button>
                  </>
                ) : null}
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
    </div>
  );
}

/* -------------------- Menu primitives -------------------- */

function MenuItem({
  icon: Icon,
  onClick,
  children,
}: {
  icon: typeof Pencil;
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
      <Icon
        size={12}
        strokeWidth={1.75}
        aria-hidden
        className="text-muted-foreground"
      />
      {children}
    </button>
  );
}

function MenuDivider() {
  return <div role="separator" className="my-1 h-px bg-border/60" />;
}
