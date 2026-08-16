import { SectionEyebrow } from '@/components/ui/section-eyebrow';

/**
 * Shared layout primitive for Artistrí's legal documents.
 *
 * # Design intent
 *
 * Legal text needs to feel *premium and quiet*, not corporate. The
 * shell gives every legal page the same:
 *
 *   - a small mono eyebrow ("LEGAL · TERMS" / "LEGAL · PRIVACY") so
 *     the user always knows what surface they're on
 *   - a `product-title` H1 — the same H1 voice the signup/onboarding
 *     surfaces use, so the document reads as part of the product
 *   - an effective-date line that's quietly typed as `<time>` for
 *     machines and screen readers
 *   - a centred reading column capped at ~760px so paragraphs never
 *     run beyond a comfortable scan length
 *   - generous vertical rhythm so the page breathes
 *
 * # Why one shell instead of inline-styling each page
 *
 * Two pages today (`/terms`, `/privacy`); more coming as we ship
 * (`/cookies` if/when we add non-essential trackers, content
 * policies once creator onboarding lands). One shell keeps the
 * typographic identity locked.
 *
 * # Public surface
 *
 *   <LegalPageShell
 *     surface="Terms"
 *     title="Artistrí Terms of Service"
 *     effectiveDate="May 14, 2026"
 *     effectiveDateMachine="2026-05-14"
 *     intro={<p>…lede…</p>}
 *   >
 *     <LegalSection id="..." number="01" heading="…">…</LegalSection>
 *     …
 *   </LegalPageShell>
 *
 * The shell renders an `<article>` containing the heading block and
 * the `<section>` children. Callers pass `<LegalSection>` (sibling
 * file) for each numbered section so the section semantics + the
 * stable anchor IDs come from one place.
 */
interface LegalPageShellProps {
  /** Tiny mono surface label, e.g. "Terms" → "LEGAL · TERMS". */
  surface: string;
  title: string;
  /** Display copy for the effective date (e.g. "May 14, 2026"). */
  effectiveDate: string;
  /** Machine-readable ISO date for the `<time datetime>` attribute. */
  effectiveDateMachine: string;
  /**
   * Lede paragraph(s) that sit between the title and the first
   * section. Pre-styled by the shell's typographic baseline so
   * call sites only need to pass `<p>` content.
   */
  intro?: React.ReactNode;
  children: React.ReactNode;
}

export function LegalPageShell({
  surface,
  title,
  effectiveDate,
  effectiveDateMachine,
  intro,
  children,
}: LegalPageShellProps) {
  return (
    // Wide outer container handles horizontal padding on small viewports;
    // the inner `max-w` clamp creates the comfortable reading column on
    // desktop. We use a regular page background — the site shell's body
    // gradient does the atmospheric work, so no per-page wash.
    <article className="mx-auto w-full max-w-[44rem] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <header className="mb-12 sm:mb-14">
        <SectionEyebrow tone="muted">Legal · {surface}</SectionEyebrow>
        {/*
          `product-title` matches the signup/onboarding voice (sans-
          serif, tight tracking, sentence-case) which reads as part
          of the product chrome rather than an editorial spread.
        */}
        <h1 className="product-title mt-4 text-balance text-3xl sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          Effective date ·{' '}
          <time dateTime={effectiveDateMachine}>{effectiveDate}</time>
        </p>
        {intro ? (
          // The lede gets the same body voice as section copy so the
          // first paragraph doesn't visually compete with the H1.
          <div className="mt-8 space-y-4 text-[0.9375rem] leading-relaxed text-foreground-soft sm:text-base sm:leading-[1.75]">
            {intro}
          </div>
        ) : null}
      </header>

      {/*
        Each child is a `<LegalSection>` rendering its own `<section>`
        + `<h2>` + body. We just stack them with vertical rhythm here.
      */}
      <div className="space-y-12 sm:space-y-14">{children}</div>

      {/*
        Quiet bottom rule — visually closes the document so the
        footer doesn't feel like it absorbs the final paragraph.
      */}
      <div
        aria-hidden
        className="mt-16 border-t border-border/60 sm:mt-20"
      />
    </article>
  );
}
