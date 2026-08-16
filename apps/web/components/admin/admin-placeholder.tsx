import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { Surface } from '@/components/ui/surface';

interface AdminPlaceholderProps {
  /** Eyebrow above the H1 (e.g. "Active users"). */
  eyebrow: string;
  /** Sentence-case H1, ends with a period. */
  title: string;
  /** Short paragraph describing what this surface will eventually do. */
  description: string;
  /**
   * Bullet list of capabilities the future surface will support —
   * helps PM/eng/design align on scope at a glance.
   */
  capabilities: ReadonlyArray<string>;
}

/**
 * Calm, future-facing placeholder for admin surfaces that aren't
 * built yet (Active users, Uploads, Analytics).
 *
 * Renders inside `<AdminShell>` (the route layout supplies the
 * shell), so we only need the surface body. The visual tone
 * mirrors live admin pages — same eyebrow, same H1 weight, same
 * paper Surface — but the page makes its scaffold posture
 * explicit so admins don't expect data.
 */
export function AdminPlaceholder({
  eyebrow,
  title,
  description,
  capabilities,
}: AdminPlaceholderProps) {
  return (
    <div className="space-y-10">
      <header>
        <SectionEyebrow>{eyebrow}</SectionEyebrow>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-3 max-w-prose text-foreground-soft">
          {description}
        </p>
      </header>

      <Surface variant="paper" padding="lg" className="max-w-2xl">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          Planned capabilities
        </p>
        <ul className="mt-5 space-y-3 text-foreground-soft">
          {capabilities.map((line) => (
            <li
              key={line}
              className="flex items-start gap-3 border-t border-border/40 pt-3 first:border-t-0 first:pt-0"
            >
              <span
                aria-hidden
                className="mt-1.5 h-[5px] w-[5px] shrink-0 rounded-full bg-foreground/40"
              />
              <span className="leading-relaxed text-pretty">{line}</span>
            </li>
          ))}
        </ul>
      </Surface>
    </div>
  );
}
