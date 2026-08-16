import { cn } from '@/lib/cn';

/**
 * A single numbered section within a legal document.
 *
 * Renders as a semantic `<section>` with an `<h2>` heading. The
 * heading carries a stable `id` (passed via `id` prop) so external
 * links can deep-link to a specific clause (`/terms#7`). The
 * "number" prop is purely visual — the `id` is the contract.
 *
 * Body content uses a constrained prose voice tuned for legal text:
 *
 *   - 15–16px body size (scales up at sm)
 *   - relaxed line-height for slow reading
 *   - `foreground-soft` colour so paragraphs read calmer than the
 *     heading without sacrificing contrast (still ≥ AA in both themes)
 *   - `<ul>` and `<p>` children get the rhythm via descendant
 *     selectors so call sites can write semantic markup directly
 *
 * Markdown-style copy isn't supported on purpose — we hand-author
 * legal copy as JSX so we never depend on a runtime markdown
 * parser for production-critical text.
 */
interface LegalSectionProps {
  /** Stable anchor ID. Used by the heading and by `/terms#<id>` links. */
  id: string;
  /** Display numeral, e.g. "1", "2". Rendered before the heading. */
  number: string;
  heading: string;
  className?: string;
  children: React.ReactNode;
}

export function LegalSection({
  id,
  number,
  heading,
  className,
  children,
}: LegalSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn('scroll-mt-24', className)}
    >
      <h2
        id={`${id}-heading`}
        className="flex items-baseline gap-3 font-sans text-lg font-semibold tracking-tight text-foreground sm:text-xl"
      >
        <span
          aria-hidden
          className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground"
        >
          {number}
        </span>
        {heading}
      </h2>

      {/*
        Body slot. We apply the prose voice via descendant selectors
        so the call site stays semantic (`<p>`, `<ul>`, `<li>`, `<a>`)
        without each one needing a className.
      */}
      <div
        className={cn(
          'mt-4 space-y-4 text-[0.9375rem] leading-relaxed text-foreground-soft sm:text-base sm:leading-[1.75]',
          '[&_p]:text-pretty',
          '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ul]:marker:text-muted-foreground/70',
          '[&_li]:text-pretty',
          '[&_a]:text-foreground [&_a]:underline [&_a]:decoration-muted-foreground/40 [&_a]:underline-offset-[3px]',
          '[&_a:hover]:decoration-foreground',
          '[&_strong]:font-semibold [&_strong]:text-foreground',
        )}
      >
        {children}
      </div>
    </section>
  );
}
