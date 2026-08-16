import { cn } from '@/lib/cn';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

interface ProcessClipProps {
  /** Cloudflare Stream `uid`. Once present, the player iframe is rendered. */
  streamUid?: string | null;
  poster?: string | null;
  caption?: string;
  className?: string;
}

/**
 * Placeholder process video player. Real implementation embeds Cloudflare
 * Stream via `https://customer-<id>.cloudflarestream.com/<uid>/iframe` or
 * uses a video element with HLS.
 */
export function ProcessClip({ streamUid, poster, caption, className }: ProcessClipProps) {
  return (
    <figure className={cn('space-y-3', className)}>
      <SectionEyebrow>Process</SectionEyebrow>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-foreground/95">
        {streamUid ? (
          <div className="absolute inset-0 flex items-center justify-center text-background">
            {/* TODO: replace with <iframe src={`https://iframe.cloudflarestream.com/${streamUid}`} ... /> */}
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-background/80">
              Process clip · {streamUid}
            </span>
          </div>
        ) : poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt="" className="h-full w-full object-cover opacity-90" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-bronze-glow">
            <span className="font-medium text-xl text-background/40">
              Process clip — coming soon
            </span>
          </div>
        )}
      </div>
      {caption && <figcaption className="text-xs text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
