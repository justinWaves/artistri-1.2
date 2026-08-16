'use client';

import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';

import { cn } from '@/lib/cn';

interface InviteDeleteDialogProps {
  open: boolean;
  /** Identity context shown in the body — usually the lead's email. */
  email: string;
  /** Disables the confirm button while the parent transition is pending. */
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Admin destructive-action confirmation dialog.
 *
 * # Why a real dialog (not in-menu confirm or `window.confirm`)
 *
 * The previous in-menu confirmation was bounded by the row-action
 * menu's fixed 208px width and got truncated. `window.confirm` is
 * jarring, can drift visually on some browsers, and can't carry the
 * row's identity (the lead's email) into the prompt copy.
 *
 * Native `<dialog>` + `dialog.showModal()` gives us a lot for free:
 *   - Focus is automatically trapped inside the dialog.
 *   - `Escape` fires the native `cancel` event → we close.
 *   - `role="dialog"` / `aria-modal="true"` semantics are implicit.
 *   - The `::backdrop` pseudo-element renders above every parent
 *     `overflow-hidden` context — including the table's nested
 *     scroll wrappers that were clipping the menu.
 *
 * We layer Tailwind on top for visual treatment + `backdrop:`
 * variant for the dim sheet.
 */
export function InviteDeleteDialog({
  open,
  email,
  busy,
  onConfirm,
  onCancel,
}: InviteDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Drive the native dialog's open state from React props. We
  // intentionally avoid `<dialog open>` because the `open` attr
  // skips `showModal()`'s top-layer + focus trap behaviour.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [open]);

  // Bridge the dialog's native `cancel` event (Escape key + browser
  // chrome) back to the parent so the cancel side-effects fire too.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handler = (event: Event) => {
      event.preventDefault();
      onCancel();
    };
    dialog.addEventListener('cancel', handler);
    return () => dialog.removeEventListener('cancel', handler);
  }, [onCancel]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="invite-delete-title"
      aria-describedby="invite-delete-body"
      className={cn(
        // The native dialog sits in the top layer; we only need to
        // size and centre it. `m-auto` works here because dialogs
        // default to absolute positioning when opened with
        // `showModal()`.
        'w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-border bg-background p-0 text-foreground shadow-2xl',
        'dark:border-border-clay/50 dark:bg-background',
        // Tailwind's `backdrop:` variant styles `::backdrop`. We
        // tint it warm-black with a slight blur so the table behind
        // recedes without competing with the dialog content.
        'backdrop:bg-black/60 backdrop:backdrop-blur-sm',
        // Drop the user-agent focus outline — the buttons inside
        // carry their own focus-visible treatment.
        'focus-visible:outline-none',
      )}
      // Prevent the browser-default centre flicker before our
      // effect calls showModal() — keep it hidden until then.
      onClick={(event) => {
        // Backdrop click → cancel. We detect "click on the dialog
        // backdrop itself" by checking whether the click target IS
        // the dialog (clicks on children bubble up with a different
        // target).
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive"
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="invite-delete-title"
              className="font-sans text-lg font-semibold leading-tight tracking-tight text-foreground"
            >
              Delete this invite?
            </h2>
            <p
              id="invite-delete-body"
              className="mt-2 text-pretty text-sm leading-relaxed text-foreground-soft"
            >
              This permanently removes{' '}
              <span className="break-all font-medium text-foreground">
                {email}
              </span>{' '}
              from the invite list. The row cannot be recovered — if you may
              want it back later, use{' '}
              <span className="text-foreground">Archive</span> instead.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse items-stretch justify-end gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className={cn(
              'inline-flex items-center justify-center rounded-md border border-border bg-background-elev px-4 py-2 text-sm font-medium text-foreground transition-colors',
              'hover:border-border-strong hover:bg-card dark:border-border-clay/50',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'disabled:cursor-not-allowed disabled:opacity-60',
            )}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-md bg-destructive px-4 py-2 text-sm font-semibold text-background transition-[background-color,box-shadow,transform] duration-150',
              'hover:bg-destructive/90',
              'shadow-[0_8px_24px_-12px_hsl(var(--destructive)/0.55)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              'active:translate-y-[1px]',
              'disabled:cursor-not-allowed disabled:opacity-70',
            )}
          >
            {busy ? 'Deleting…' : 'Delete invite'}
          </button>
        </div>
      </div>
    </dialog>
  );
}
