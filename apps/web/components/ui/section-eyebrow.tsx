import * as React from 'react';
import { cn } from '@/lib/cn';

interface SectionEyebrowProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** Optional small index/numeral shown before the label, e.g. "01". */
  index?: string;
  /** Use a more discreet visual weight. */
  tone?: 'default' | 'muted';
}

/**
 * Letterspaced uppercase eyebrow text — the "museum placard" voice.
 *
 *   <SectionEyebrow index="01">Provenance</SectionEyebrow>
 *
 * Used to anchor sections, mark provenance/metadata, and quietly signal
 * the editorial scaffolding without pulling focus from the main type.
 */
export function SectionEyebrow({
  className,
  children,
  index,
  tone = 'default',
  ...props
}: SectionEyebrowProps) {
  return (
    <p
      className={cn(
        'font-mono text-[0.6875rem] uppercase leading-none',
        tone === 'muted' ? 'text-muted' : 'text-muted-foreground',
        className,
      )}
      style={{ letterSpacing: '0.18em' }}
      {...props}
    >
      {index && (
        <span className="mr-3 text-foreground-soft/70">{index}</span>
      )}
      {children}
    </p>
  );
}
