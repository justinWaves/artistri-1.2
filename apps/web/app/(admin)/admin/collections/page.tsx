import { SectionEyebrow } from '@/components/ui/section-eyebrow';
import { Surface } from '@/components/ui/surface';

export default function AdminCollectionsPage() {
  return (
    <div className="space-y-8">
      <header>
        <SectionEyebrow>Collections</SectionEyebrow>
        <h1 className="mt-3 font-sans text-4xl font-semibold leading-tight tracking-tight text-foreground">
          Curated collections
        </h1>
        <p className="mt-3 max-w-prose text-foreground-soft">
          Build small, deliberate sets. The home page pulls from here.
        </p>
      </header>

      <ul className="grid gap-4 md:grid-cols-2">
        <Surface as="div" variant="paper" padding="md" className="space-y-1">
          <SectionEyebrow tone="muted">Published</SectionEyebrow>
          <h3 className="mt-2 font-sans text-xl font-semibold tracking-tight text-foreground">
            First Light
          </h3>
          <p className="mt-1 font-mono text-xs text-muted-foreground">/collections/first-light</p>
        </Surface>
        <Surface as="div" variant="paper" padding="md" className="space-y-1">
          <SectionEyebrow tone="muted">Published</SectionEyebrow>
          <h3 className="mt-2 font-sans text-xl font-semibold tracking-tight text-foreground">
            Made with the Hand
          </h3>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            /collections/made-with-the-hand
          </p>
        </Surface>
      </ul>

      <p className="text-xs text-muted-foreground">
        TODO: CRUD via <code>CollectionDraftInputSchema</code> + Server Actions.
      </p>
    </div>
  );
}
