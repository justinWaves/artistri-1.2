'use client';

import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

import { cn } from '@/lib/cn';

interface AdminDialogProps {
  /**
   * Whether the dialog should be visually open. Drives the native
   * `showModal()` / `close()` calls. Consumers can also unmount the
   * dialog to close it — both paths work.
   */
  open: boolean;
  /**
   * Fires for every dismiss path: X button, Escape key, backdrop
   * click. The consumer is responsible for translating this into a
   * state update.
   */
  onClose: () => void;
  /** Title rendered as `<h2>` in the dialog header. */
  title: string;
  /**
   * Optional supporting copy under the title. Rendered as a `<p>`
   * inside the description region so screen readers pick it up via
   * `aria-describedby`.
   */
  description?: React.ReactNode;
  /**
   * Width preset:
   *   - `sm` (≈28rem) — destructive confirmations, single-field forms
   *   - `md` (≈34rem) — small forms (password, role)
   *   - `lg` (≈44rem) — multi-field forms (edit profile, add admin)
   *
   * All variants clamp to `100vw - 2rem` so they're usable on
   * narrow viewports without horizontal overflow.
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Visual tone — `destructive` tints the title text in the
   * `--destructive` token so the heading reads as "this action is
   * irreversible" before the user even gets to the body copy.
   */
  tone?: 'default' | 'destructive';
  /**
   * When true, all dismiss paths are no-ops. Wire this to the
   * action's `pending` flag so the dialog can't be torn down mid-
   * submit and leave a half-applied mutation. Consumers should
   * also disable their footer buttons.
   */
  busy?: boolean;
  /** Hide the top-right X button. Defaults to false. */
  hideClose?: boolean;
  children: React.ReactNode;
}

/**
 * Size tokens — using arbitrary values + `min()` so the dialog
 * always fits on viewport with an 1rem gutter on either side.
 */
const SIZE_CLASS: Record<NonNullable<AdminDialogProps['size']>, string> = {
  sm: 'w-[min(28rem,calc(100vw-2rem))]',
  md: 'w-[min(34rem,calc(100vw-2rem))]',
  lg: 'w-[min(44rem,calc(100vw-2rem))]',
};

/**
 * The admin surface's canonical modal shell.
 *
 * # Why native `<dialog>`
 *
 * `dialog.showModal()` gives us:
 *   - Top-layer rendering, so the modal isn't clipped by any
 *     ancestor `overflow-hidden` (important inside tables).
 *   - Automatic focus trap.
 *   - Native Escape → `cancel` event (bridged to `onClose`).
 *   - `::backdrop` pseudo-element styling (we tint it warm-black
 *     with a slight blur).
 *
 * # Composition
 *
 * The primitive is a pure shell — header + scrollable body. The
 * consumer puts the form (or content) inside, ending in an
 * `<AdminDialogFooter>` for action buttons. This keeps form
 * actions, `useActionState`, and inline result messages inside
 * the consumer's component without the shell needing opinions
 * about any of that.
 *
 * # Why open prop + conditional rendering both work
 *
 * The `open` prop drives `showModal()`/`close()` for consumers
 * that want to keep the dialog mounted (e.g. the existing
 * `<InviteDeleteDialog>` flow). For staff dialogs we unmount the
 * component on close instead, so `useActionState` resets cleanly
 * between sessions — but the `open` prop is still required to
 * initially trigger `showModal()` on mount.
 */
export function AdminDialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  tone = 'default',
  busy = false,
  hideClose = false,
  children,
}: AdminDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // `useId` so multiple dialogs on the same page don't collide on
  // aria-labelledby / aria-describedby targets.
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [open]);

  // Bridge the native `cancel` event (Escape + browser chrome) to
  // the parent's onClose. We preventDefault so the dialog doesn't
  // close before the consumer's state update lands — `useEffect`
  // above will close it on the next render.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handler = (event: Event) => {
      event.preventDefault();
      if (busy) return;
      onClose();
    };
    dialog.addEventListener('cancel', handler);
    return () => dialog.removeEventListener('cancel', handler);
  }, [onClose, busy]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={(event) => {
        if (busy) return;
        // Detect backdrop click: the click target IS the dialog
        // node (clicks on children bubble up with a different
        // target). The native ::backdrop is rendered as the
        // dialog's own click region for this purpose.
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={cn(
        SIZE_CLASS[size],
        // Centering: Tailwind's preflight resets `margin` on all
        // elements, which zeroes out the browser UA-stylesheet
        // `margin: auto` that normally centres a `showModal()`
        // dialog in the viewport. We restore it with an explicit
        // translate-based centre so the dialog is vertically AND
        // horizontally centred on every browser without relying on
        // UA defaults.
        'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
        'rounded-xl border border-border bg-background p-0 text-foreground shadow-2xl',
        'dark:border-border-clay/50 dark:bg-background',
        'backdrop:bg-black/60 backdrop:backdrop-blur-sm',
        'focus-visible:outline-none',
      )}
    >
      <header className="flex items-start justify-between gap-4 border-b border-border/60 px-6 py-5">
        <div className="min-w-0 flex-1">
          <h2
            id={titleId}
            className={cn(
              'font-sans text-lg font-semibold leading-tight tracking-tight',
              tone === 'destructive' ? 'text-destructive' : 'text-foreground',
            )}
          >
            {title}
          </h2>
          {description ? (
            <p
              id={descriptionId}
              className="mt-1.5 text-pretty text-sm leading-relaxed text-foreground-soft"
            >
              {description}
            </p>
          ) : null}
        </div>
        {!hideClose ? (
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close dialog"
            className={cn(
              'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors',
              'hover:bg-card hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'disabled:cursor-not-allowed disabled:opacity-50',
            )}
          >
            <X size={14} strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
      </header>

      {/*
        Scrollable body. The clamp ensures the dialog never grows
        past the viewport on tall forms — the body scrolls
        internally while the header stays pinned. `12rem` of
        reserved space accommodates the header height plus
        comfortable viewport gutters on smaller screens.
      */}
      <div className="max-h-[min(40rem,calc(100vh-12rem))] overflow-y-auto px-6 py-5">
        {children}
      </div>
    </dialog>
  );
}

/**
 * Footer row for dialog action buttons. Stacks the buttons on
 * narrow viewports (Cancel below the primary action, matching the
 * `<InviteDeleteDialog>` pattern), aligns horizontally from `sm`
 * upward. A top border + spacing separate the action region from
 * the form body above.
 */
export function AdminDialogFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col-reverse items-stretch justify-end gap-2 border-t border-border/60 pt-5 sm:flex-row sm:items-center">
      {children}
    </div>
  );
}
