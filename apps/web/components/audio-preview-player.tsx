'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/cn';

interface AudioPreviewPlayerProps {
  /** Public URL of a 30–60s preview clip. Full audio is gated behind purchase. */
  src?: string;
  title?: string;
  className?: string;
}

/**
 * Placeholder audio preview player. Renders a minimal play/pause UI without
 * pulling in a heavy waveform library. Real implementation should:
 *  - generate a waveform peak array at upload time
 *  - render with `<canvas>` or `wavesurfer.js`
 *  - emit `WorkProcessOpened` analytics events on play
 */
export function AudioPreviewPlayer({ src, title, className }: AudioPreviewPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div
      className={cn(
        'flex items-center gap-5 rounded-lg border border-border bg-card/60 p-5 backdrop-blur-sm',
        'transition-colors duration-300 hover:bg-card',
        className,
      )}
    >
      <button
        type="button"
        disabled={!src}
        onClick={() => setIsPlaying((p) => !p)}
        className={cn(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
          'border border-border-strong bg-background-elev text-foreground',
          'transition-all duration-200 ease-editorial',
          'hover:border-accent hover:text-accent hover:scale-105',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'disabled:opacity-40 disabled:cursor-not-allowed',
        )}
        aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
      >
        {isPlaying ? <Pause size={16} strokeWidth={1.5} /> : <Play size={16} strokeWidth={1.5} className="translate-x-[1px]" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-lg leading-tight text-foreground truncate">
          {title ?? 'Audio preview'}
        </p>
        <p className="mt-1 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted-foreground">
          {src ? '30s preview · full release with purchase' : 'No preview available'}
        </p>
      </div>
    </div>
  );
}
