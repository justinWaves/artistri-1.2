import { SectionEyebrow } from '@/components/ui/section-eyebrow';

export default function AboutPage() {
  return (
    <article className="container-reading py-20 md:py-28">
      <header className="animate-reveal">
        <SectionEyebrow>About</SectionEyebrow>
        <h1 className="display-title mt-5 text-4xl md:text-6xl">
          We started Artistrí for one reason.
        </h1>
      </header>

      <div className="mt-12 space-y-7 text-lg leading-relaxed text-foreground-soft text-pretty">
        <p className="font-medium text-2xl leading-snug text-foreground">
          The internet is being flooded with generic, algorithmically-optimized content. There
          is more of it every day, and almost none of it has a person on the other end you can
          name.
        </p>

        <p>
          We don&apos;t think that&apos;s bad because of any particular technology. We think
          it&apos;s bad because{' '}
          <em className="font-semibold not-italic text-foreground">
            attention without authorship is empty.
          </em>{' '}
          A song without a maker is a sound effect. A painting without a hand is a placeholder.
        </p>
      </div>

      {/*
        Pull quote / thesis breaker.

        Wrapped in a `<section id="thesis">` so the footer's
        "Our thesis" link (`/about#thesis`) resolves to a
        meaningful anchor. `scroll-mt-24` keeps the target below
        any sticky header chrome when the browser jumps to it.
      */}
      <section id="thesis" className="scroll-mt-24">
        <PullQuote>Attention without authorship is empty.</PullQuote>
      </section>

      <div className="space-y-7 text-lg leading-relaxed text-foreground-soft text-pretty">
        <p>
          Artistrí is built to be the opposite of that. Every work has a real person, a real
          process, and a real story. We ask creators to tell us how they made it, what it
          means, and where AI fits — or doesn&apos;t — in their practice.
        </p>
      </div>

      <PullQuote>Curation comes before any algorithm.</PullQuote>

      <div className="space-y-7 text-lg leading-relaxed text-foreground-soft text-pretty">
        <p>
          We curate carefully, in small groups. There is no infinite feed. There is no
          ranking. We don&apos;t personalize the home page based on what you click. The same
          collection is on the wall for everyone, the way it would be at a gallery opening.
        </p>
      </div>

      <PullQuote>Commerce comes after connection.</PullQuote>

      <div className="space-y-7 text-lg leading-relaxed text-foreground-soft text-pretty">
        <p>
          Buying is optional. Some works are for sale, with editions and provenance. Others
          aren&apos;t. The work and the story are the product. The shop is a footnote.
        </p>

        <p className="font-medium text-xl leading-relaxed text-foreground">
          We hope you find someone here you want to follow for years.
        </p>
      </div>
    </article>
  );
}

function PullQuote({ children }: { children: React.ReactNode }) {
  return (
    <figure className="my-14 flex flex-col items-start gap-5">
      <span aria-hidden className="h-px w-16 bg-border-strong" />
      <blockquote className="font-semibold text-3xl leading-[1.15] text-foreground text-balance md:text-4xl">
        {children}
      </blockquote>
    </figure>
  );
}
