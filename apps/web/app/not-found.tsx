import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SectionEyebrow } from '@/components/ui/section-eyebrow';

export default function NotFound() {
  return (
    <main className="container-reading py-32 text-center">
      <SectionEyebrow>404</SectionEyebrow>
      <h1 className="mt-5 font-semibold text-5xl leading-tight tracking-display text-foreground md:text-6xl">
        We couldn&apos;t find that.
      </h1>
      <p className="mt-6 leading-relaxed text-foreground-soft">
        The work, creator, or collection you&apos;re looking for may have moved or been
        unpublished.
      </p>
      <Button asChild variant="primary" size="md" className="mt-10">
        <Link href="/app/discover">Back to discover</Link>
      </Button>
    </main>
  );
}
