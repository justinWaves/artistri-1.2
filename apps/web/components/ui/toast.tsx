import { ClipboardCheck } from 'lucide-react';
import { toast as sonnerToast } from 'sonner';

/**
 * Canonical toast helper API for Artistrí.
 *
 * Every toast in the product is fired through this object; pages and
 * components should never import from `sonner` directly. That keeps
 * the visual language, defaults, and accessibility behaviour
 * consistent across the public site, the dashboards, and admin.
 *
 * # Levels
 *
 *   - `toast.success(msg)` — confirmed mutation, polite aria-live.
 *   - `toast.error(msg)`   — failed mutation or recoverable error,
 *                            assertive aria-live.
 *   - `toast.info(msg)`    — neutral signal (e.g. "Refreshed").
 *   - `toast.copy(msg)`    — clipboard confirmation. Renders a
 *                            distinct clipboard icon so admins can
 *                            distinguish "I copied something" from
 *                            "your action succeeded" at a glance.
 *
 * # Why these specific levels
 *
 * Sonner ships `success` / `error` / `info` / `warning` natively. We
 * intentionally don't expose `warning` as a separate level — Artistrí
 * doesn't have a tonal slot for amber-warning right now, and the
 * `error` ember treatment is the right floor for "something is off".
 * The custom `copy` variant fills a real need we hit on the admin
 * Invite List: clipboard confirmations should look ambient, not
 * celebratory.
 *
 * # Options
 *
 * Kept deliberately small. Pages that need actions or descriptions
 * pass them through; everything else inherits the `<Toaster />`
 * defaults defined in `toaster.tsx`.
 */

export interface ToastOptions {
  /** Optional supporting line under the title. Keep it short. */
  description?: string;
  /** Override the default 4000ms duration. */
  duration?: number;
  /** Optional inline action button (e.g. "Undo"). */
  action?: {
    label: string;
    onClick: () => void;
  };
}

function buildOptions(opts?: ToastOptions) {
  if (!opts) return undefined;
  return {
    description: opts.description,
    duration: opts.duration,
    action: opts.action
      ? { label: opts.action.label, onClick: opts.action.onClick }
      : undefined,
  };
}

export const toast = {
  success(message: string, options?: ToastOptions) {
    return sonnerToast.success(message, buildOptions(options));
  },
  error(message: string, options?: ToastOptions) {
    return sonnerToast.error(message, buildOptions(options));
  },
  info(message: string, options?: ToastOptions) {
    return sonnerToast.info(message, buildOptions(options));
  },
  /**
   * Clipboard confirmation. Visually distinct from `success` so
   * admins triaging rows can scan "I copied X" vs "I changed Y"
   * without reading the message.
   */
  copy(message: string, options?: ToastOptions) {
    return sonnerToast(message, {
      ...buildOptions(options),
      icon: <ClipboardCheck size={16} strokeWidth={2} aria-hidden />,
    });
  },
};
