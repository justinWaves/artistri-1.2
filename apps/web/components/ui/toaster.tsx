'use client';

import { useTheme } from 'next-themes';
import { Toaster as SonnerToaster } from 'sonner';
import { CheckCircle2, Info, XOctagon } from 'lucide-react';

/**
 * Global toast viewport for Artistrí.
 *
 * # Architecture
 *
 *   - Mounted exactly once at the app root (`apps/web/app/layout.tsx`).
 *   - Sonner portals into `document.body`, so this component does not
 *     need to live near any specific page; it floats at the top of
 *     the DOM tree.
 *   - We pass `unstyled: true` and provide our own `classNames` so the
 *     toast visuals are fully Artistrí-controlled — no Sonner default
 *     styles bleed through.
 *
 * # Z-index contract
 *
 * The toast viewport sits at `z-[60]` — above every interactive
 * surface defined in the project today:
 *
 *   z-30   nav, headers, dashboard mobile nav
 *   z-40   dropdown click-away catchers
 *   z-50   dropdown menus / popovers (e.g. invite row actions)
 *   z-[60] toast viewport (this file)         ← new
 *
 * Any future modal/dialog should sit at z-[55] (between popovers and
 * toasts) so that an open dialog still surfaces a toast on top.
 *
 * # Visual language — "liquid glass"
 *
 * Each toast is a single layered surface:
 *   - semi-transparent surface using the active theme's role tokens
 *   - heavy backdrop-blur + saturate so the chrome behind it warms up
 *   - 1px inset highlight at the top edge for the lit-glass feel
 *   - soft drop shadow for elevation
 *   - 1rem border radius (rounded-2xl) — friendly, not pill-extreme
 *
 * # Reduced motion
 *
 * Sonner respects `prefers-reduced-motion` natively for its enter/exit
 * spring; the only motion we add on top is `transition-colors` for
 * hover states, which is also reduced-motion safe.
 *
 * # Why a wrapper rather than using `<Toaster />` directly
 *
 * Apps that import Sonner directly tend to drift: one page enables
 * `richColors`, another sets a different `position`, a third applies
 * its own styling. Centralising every Sonner option here means every
 * toast in the product looks and behaves the same.
 */
export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      // Top-center — sits in eye-line (Linear / Notion / Vercel
      // convention), doesn't compete with bottom nav or footer
      // chrome on either desktop or mobile, and reads as authoritative
      // confirmation rather than passive ambient feedback.
      position="top-center"
      offset={24}
      mobileOffset={{
        top: 'calc(env(safe-area-inset-top) + 12px)',
        left: 16,
        right: 16,
      }}
      gap={10}
      visibleToasts={4}
      pauseWhenPageIsHidden
      // Renders our SVG icons rather than Sonner's tiny defaults.
      icons={{
        success: <CheckCircle2 size={16} strokeWidth={2.25} aria-hidden />,
        error: <XOctagon size={16} strokeWidth={2.25} aria-hidden />,
        info: <Info size={16} strokeWidth={2.25} aria-hidden />,
      }}
      // Sonner sets z-index inline at 9999 by default, which would
      // sit *above* our scale unanchored. Pin it to our z-[60] band
      // so future modals can intentionally choose to be above or
      // below toasts.
      //
      // `--width: auto` overrides Sonner's default 356px wrapper
      // width so the toast hugs its content (with min/max bounds
      // applied on the toast itself, below). On `top-center` the
      // wrapper's `translate(-50%)` keeps the auto-sized box
      // centered on the viewport.
      style={
        {
          zIndex: 60,
          ['--width' as string]: 'auto',
        } as React.CSSProperties
      }
      toastOptions={{
        unstyled: true,
        duration: 4000,
        classNames: {
          // The glass plate — content-width with sane bounds so
          // short toasts ("Signed out") don't leave a giant trailing
          // void, and long ones (description text) wrap before they
          // get unreadable. `items-center` centers the icon badge
          // against the text on single-line toasts AND against the
          // title+description stack on two-line toasts; both read
          // as intentional rather than top-aligned.
          toast: [
            'group pointer-events-auto relative isolate',
            'inline-flex items-center gap-3 w-fit min-w-[260px] max-w-[440px]',
            'rounded-2xl border px-4 py-3',
            'text-[0.9375rem] leading-snug text-foreground',
            // Theme-aware base surface (high-opacity, near-solid).
            'bg-[hsl(var(--background-elev)/0.96)] dark:bg-[hsl(var(--surface)/0.92)]',
            'border-[hsl(var(--ink)/0.14)] dark:border-[hsl(var(--paper)/0.18)]',
            // Liquid glass: blur + saturate the chrome behind. We
            // drop the surface alpha by ~10% only when the browser
            // actually supports backdrop-filter so the blur has
            // something translucent to work on.
            'backdrop-blur-xl backdrop-saturate-150',
            'supports-[backdrop-filter]:bg-[hsl(var(--background-elev)/0.84)]',
            'dark:supports-[backdrop-filter]:bg-[hsl(var(--surface)/0.78)]',
            // Soft outer drop + a stronger 1px inner top highlight
            // (lit-glass edge), plus a faint inner bottom shadow
            // so the toast reads as a floating plate. Outer shadow
            // is intentionally tight — `-18px` spread + small offset
            // keeps the halo close to the plate edge so it reads as
            // contact shadow, not a stage-light underglow.
            'shadow-[0_1px_0_hsl(var(--paper)/0.55)_inset,0_-1px_0_hsl(var(--ink)/0.06)_inset,0_10px_24px_-18px_hsl(var(--ink)/0.30)]',
            'dark:shadow-[0_1px_0_hsl(var(--paper)/0.18)_inset,0_-1px_0_hsl(var(--ink)/0.18)_inset,0_12px_28px_-18px_hsl(var(--ink)/0.50)]',
            // Symmetric top-to-bottom sheen — light catching glass
            // from directly above. Avoids the lopsided "spotlight"
            // feel of a corner-anchored radial.
            'before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl',
            'before:bg-[linear-gradient(180deg,hsl(var(--paper)/0.18)_0%,transparent_45%)]',
            'before:opacity-100 dark:before:opacity-55',
            // Smooth color transition for hover/dismiss states.
            'transition-colors duration-200',
          ].join(' '),
          title:
            'font-medium tracking-tight text-[0.9375rem] leading-snug text-foreground [&+div]:mt-1',
          description:
            'text-[0.8125rem] leading-relaxed text-foreground-soft',
          // Content column — title (+ optional description). `min-w-0`
          // lets it shrink under the toast's `max-w` instead of
          // pushing the plate to its absolute upper bound.
          content: 'min-w-0 flex-1',
          // Icon badge — a small circular plate that picks up the
          // role tint (mint / ember / neutral) via the per-type
          // classes below. Sized to feel like a coin next to the
          // text rather than a chip stuck on the side.
          icon: [
            'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
            'border border-[hsl(var(--ink)/0.10)] dark:border-[hsl(var(--paper)/0.14)]',
            'bg-[hsl(var(--background)/0.65)] dark:bg-[hsl(var(--ink)/0.25)]',
            'shadow-[0_1px_0_hsl(var(--paper)/0.30)_inset]',
            'dark:shadow-[0_1px_0_hsl(var(--paper)/0.10)_inset]',
            '[&>svg]:h-[15px] [&>svg]:w-[15px]',
          ].join(' '),
          // Per-role badge tints. `!` overrides the neutral base
          // border/bg on the icon class above. Order matters for
          // the data-icon descendant selector to bind to the
          // current toast's icon container.
          success: [
            '[&_[data-icon]]:!border-[hsl(var(--mint)/0.45)]',
            '[&_[data-icon]]:!bg-[hsl(var(--mint)/0.14)]',
            '[&_[data-icon]]:text-mint',
          ].join(' '),
          info: [
            '[&_[data-icon]]:!border-[hsl(var(--ink)/0.16)]',
            '[&_[data-icon]]:text-foreground-soft',
          ].join(' '),
          // Errors get a stronger ember border + tinted icon, but
          // still never a loud red surface.
          error: [
            '!border-[hsl(var(--ember)/0.55)]',
            '[&_[data-icon]]:!border-[hsl(var(--ember)/0.45)]',
            '[&_[data-icon]]:!bg-[hsl(var(--ember)/0.14)]',
            '[&_[data-icon]]:text-ember',
          ].join(' '),
          closeButton:
            'rounded-md border border-[hsl(var(--border)/0.6)] bg-transparent text-muted-foreground hover:text-foreground',
          actionButton:
            'rounded-md bg-foreground px-3 py-1.5 text-[0.8125rem] font-medium text-background hover:bg-foreground-soft',
          cancelButton:
            'rounded-md px-3 py-1.5 text-[0.8125rem] text-muted-foreground hover:text-foreground',
        },
      }}
    />
  );
}
