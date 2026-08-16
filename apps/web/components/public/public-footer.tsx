import Link from 'next/link';

import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/cn';

interface PublicFooterProps {
  className?: string;
}

/**
 * Canonical public-surface footer — used on every visitor-facing
 * route: `/`, `/signup`, `/invite`, the `(legal)` group, the
 * `(marketing)` group, and the `(public)` product surfaces.
 *
 * # Why one canonical footer
 *
 * Prior to 2026-05-14 we shipped two footers in parallel:
 *
 *   - `SiteFooter` — a four-column directory with Discover / Featured
 *     works / Collections / Creators / Apply / Portal links. Mounted
 *     on `(legal)`, `(marketing)`, and `(public)`. The directory
 *     surfaced product routes that aren't ready for invite-only beta
 *     traffic, and the multi-column layout read as "marketing
 *     sitemap" rather than "premium public chrome".
 *   - `GatewayFooter` — a minimal Terms · Privacy · © · ThemeToggle
 *     strip mounted on `/`, `/signup`, `/invite`. Closer to what we
 *     wanted, but missing About / Our thesis and the brand tagline.
 *
 * Both were retired in favour of this single component so the
 * footer reads identically across every public surface — Sanity-
 * level minimalism, not a directory.
 *
 * # Layout (desktop, lg+)
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │                                                              │
 *   │         TERMS · PRIVACY · ABOUT · OUR THESIS         [☀ ⊙ ☾] │
 *   │   © 2026 ARTISTRÍ · CURATED · INVITE-ONLY · HUMAN-AUTHORED  │
 *   │                                                              │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * Centered two-row stack reads as a designed footer rather than a
 * meta strip. The first iteration of this component used three
 * competing horizontal slots (`copyright | nav | tagline+toggle`),
 * which at typical laptop widths read as cramped and unbalanced.
 * Stacking centers the visual weight and gives the nav and meta
 * lines their own breathing room.
 *
 * The `ThemeToggle` is absolute-positioned to the right edge so the
 * stacked content stays optically centered — the toggle is a
 * utility action, not part of the editorial rhythm.
 *
 * # Layout (mobile, < lg)
 *
 *   ┌──────────────────────────────────────────┐
 *   │  TERMS · PRIVACY · ABOUT          [☀⊙☾]  │
 *   └──────────────────────────────────────────┘
 *
 * Single row on mobile — no two-layer footer. The earlier
 * iteration stacked three rows (nav, copyright+toggle, tagline)
 * which added vertical scroll on viewport-tight gateway pages
 * and read as "more important than it is". The compact one-row
 * pattern keeps the footer feeling like chrome, not content.
 *
 * "Our thesis", copyright, and the brand tagline are dropped on
 * mobile: About is the entry to thesis content (and the `#thesis`
 * anchor still works once the page is open), and the copyright /
 * tagline copy is editorial chrome that earns its space on
 * desktop but crowds a phone footer. They all reappear at `lg+`.
 *
 * # What does NOT belong here
 *
 * - Discover / Featured works / Collections / Creators — those are
 *   app-product surfaces, not public footer destinations during the
 *   invite-only beta.
 * - Apply / Portal — replaced by the `/invite` and `/signup` flow.
 * - Social links — future, with a "KEEP IN TOUCH" eyebrow.
 * - System status pill — removed; the static "● SYSTEM ONLINE"
 *   carried no real signal and read as decorative chrome.
 *   Reintroduce only when wired to live monitoring with a
 *   meaningful unhealthy state.
 *
 * # Theme toggle
 *
 * Uses the 3-state segmented control (Light / System / Dark) so
 * every public surface has a consistent toggle home. Visually
 * subdued on mobile (`border-border/40 bg-background-soft/60`)
 * so it never competes with content above; canonical contrast
 * from `sm+`.
 */
export function PublicFooter({ className }: PublicFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer
      className={cn(
        'relative shrink-0',
        // Border lifts slightly in dark mode (was /08) so the
        // separator between page and footer reads as intentional
        // rather than as a hairline rendering glitch.
        'border-t border-border/70 dark:border-[rgba(255,253,249,0.10)]',
        className,
      )}
    >
      <div className="container-page py-3 sm:py-3.5 lg:py-7">
        {/* ── Desktop (lg+) — centered stack, toggle absolute-right ── */}
        <div className="relative hidden lg:block">
          <nav
            aria-label="Site"
            className="flex items-center justify-center gap-3"
          >
            <FooterLink href="/terms">Terms</FooterLink>
            <Sep />
            <FooterLink href="/privacy">Privacy</FooterLink>
            <Sep />
            <FooterLink href="/about">About</FooterLink>
            <Sep />
            <FooterLink href="/about#thesis">Our thesis</FooterLink>
          </nav>

          <div className="mt-3 flex items-center justify-center gap-2.5">
            <Copyright year={year} />
            <Sep />
            <Tagline />
          </div>

          {/*
            Absolute so the centered stack above stays optically
            centered regardless of the toggle's width — the toggle
            is a utility action, not part of the editorial rhythm.
          */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2">
            <ThemeToggle className="border-border/70 bg-background-soft/80 dark:border-[rgba(255,253,249,0.12)] dark:bg-[rgba(255,253,249,0.05)]" />
          </div>
        </div>

        {/*
          ── Mobile (< lg) — single row ──
          Nav on the left, theme toggle on the right. No copyright
          or tagline on mobile — they're editorial chrome that
          earns its space on desktop but crowds a phone footer.
        */}
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <nav
            aria-label="Site"
            className="flex items-center gap-2 sm:gap-2.5"
          >
            <FooterLink href="/terms">Terms</FooterLink>
            <Sep />
            <FooterLink href="/privacy">Privacy</FooterLink>
            <Sep />
            <FooterLink href="/about">About</FooterLink>
          </nav>

          <ThemeToggle className="border-border/40 bg-background-soft/60 dark:border-[rgba(255,253,249,0.08)] dark:bg-[rgba(255,253,249,0.04)] sm:border-border/70 sm:bg-background-soft/80 dark:sm:border-[rgba(255,253,249,0.12)] dark:sm:bg-[rgba(255,253,249,0.05)]" />
        </div>
      </div>
    </footer>
  );
}

/* -------------------- Internals -------------------- */

/**
 * Mono-caps link used across the footer.
 *
 * Contrast lifted from the first iteration (was `/85` light and
 * `/70` dark) — the screenshot revealed the dark-mode caps almost
 * disappeared against the deep ink page background. `/85` dark
 * reads as the same understated weight the gateway footer had
 * before the refactor, without crowding the editorial content
 * above.
 */
function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground/90 dark:text-muted-foreground/85 transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:underline"
    >
      {children}
    </Link>
  );
}

/**
 * Quiet middle-dot separator between footer items. Aria-hidden
 * because it's purely decorative — screen readers should hear
 * the link list, not "dot, dot, dot".
 */
function Sep() {
  return (
    <span
      aria-hidden
      className="select-none font-mono text-[0.625rem] text-muted-foreground/40 dark:text-muted-foreground/35"
    >
      ·
    </span>
  );
}

function Copyright({ year }: { year: number }) {
  return (
    <p className="font-mono text-[0.5875rem] uppercase tracking-[0.20em] text-muted-foreground/75 dark:text-muted-foreground/65 lg:text-[0.625rem]">
      © {year} Artistrí
    </p>
  );
}

function Tagline({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'font-mono text-[0.5875rem] uppercase tracking-[0.20em] text-muted-foreground/70 dark:text-muted-foreground/60 lg:text-[0.625rem]',
        className,
      )}
    >
      Curated · Invite-only · Human-authored
    </p>
  );
}
