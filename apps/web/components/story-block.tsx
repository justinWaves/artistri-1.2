import { cn } from '@/lib/cn';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

interface StoryBlockProps {
  label?: string;
  title?: string;
  body: string;
  className?: string;
}

/**
 * Editorial story block.
 *
 * On Artistrí, story is part of the work's meaning, not "extra content".
 * The block is intentionally generous with whitespace and uses display
 * type to invite reading. The first paragraph gets a slightly larger size
 * and a medium-weight lead — the gallery-publication "drop intro" treatment.
 */
export function StoryBlock({ label = 'The story', title, body, className }: StoryBlockProps) {
  const paragraphs = body.split(/\n\s*\n/);
  const [first, ...rest] = paragraphs;

  return (
    <section className={cn('container-reading py-16', className)}>
      <SectionEyebrow>{label}</SectionEyebrow>
      {title && (
        <h2 className="mt-4 font-semibold text-3xl leading-tight tracking-display text-foreground md:text-4xl">
          {title}
        </h2>
      )}
      <div className="mt-8 space-y-6 text-lg leading-relaxed text-foreground-soft">
        {first && (
          <p className="font-medium text-2xl leading-snug text-foreground">
            {first}
          </p>
        )}
        {rest.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </section>
  );
}
