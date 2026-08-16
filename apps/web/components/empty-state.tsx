import { cn } from '@/lib/cn';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  eyebrow,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background-soft px-6 py-20 text-center',
        className,
      )}
    >
      {eyebrow && <SectionEyebrow tone="muted">{eyebrow}</SectionEyebrow>}
      <h3 className={cn('font-semibold text-2xl text-foreground', eyebrow && 'mt-4')}>
        {title}
      </h3>
      {description && (
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-foreground-soft">
          {description}
        </p>
      )}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}
