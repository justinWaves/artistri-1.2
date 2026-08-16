import type { Meta, StoryObj } from '@storybook/react';

import { CONTENT_VERTICALS } from '@artistri/product-types';

import {
  ContentVerticalTag,
  ContentVerticalTagRow,
} from './ContentVerticalTag';

/**
 * Canonical Artistrí category-tag component.
 *
 * Source of truth for what gets rendered: `CONTENT_VERTICALS` in
 * `@artistri/product-types`. The five launch verticals are Music
 * (Ember), Visual Art (Violet — allowed here as the one place
 * violet stays a dominant color), Physical Art (Ink+Paper), Food
 * (Mint), Events (Ember soft / rose).
 */
const meta: Meta<typeof ContentVerticalTag> = {
  title: 'Primitives/ContentVerticalTag',
  component: ContentVerticalTag,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: [
          'Pitch-deck-cover category tag.',
          '',
          'Use these to surface the cultural surface area Artistrí ',
          'covers — never as decorative chips.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
  args: {
    vertical: 'music',
    variant: 'solid',
    size: 'md',
  },
  argTypes: {
    vertical: {
      control: { type: 'select' },
      options: CONTENT_VERTICALS.map((v) => v.id),
    },
    variant: {
      control: { type: 'inline-radio' },
      options: ['solid', 'outline', 'soft'],
    },
    size: {
      control: { type: 'inline-radio' },
      options: ['sm', 'md', 'lg'],
    },
  },
};
export default meta;

type Story = StoryObj<typeof ContentVerticalTag>;

/* ------------ Single tag, sandbox ------------ */

export const Playground: Story = {};

/* ------------ Pitch-deck cover row (solid) ------------ */

export const LaunchRowSolid: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Solid · launch row
      </p>
      <ContentVerticalTagRow variant="solid" size="md" />
    </div>
  ),
};

export const LaunchRowOutline: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Outline · for dense product UI
      </p>
      <ContentVerticalTagRow variant="outline" size="md" />
    </div>
  ),
};

export const LaunchRowSoft: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Soft · for editorial body copy and inline mentions
      </p>
      <ContentVerticalTagRow variant="soft" size="md" />
    </div>
  ),
};

/* ------------ Sizes ------------ */

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ContentVerticalTagRow variant="solid" size="sm" />
      <ContentVerticalTagRow variant="solid" size="md" />
      <ContentVerticalTagRow variant="solid" size="lg" />
    </div>
  ),
};

/* ------------ Light vs Dark surface previews ------------ */

export const OnLightSurface: Story = {
  render: () => (
    <div className="flex flex-col gap-6 rounded-card bg-paper p-8">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-night-surface/60">
        On Paper Warm — solid
      </p>
      <ContentVerticalTagRow variant="solid" />
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-night-surface/60">
        On Paper Warm — soft
      </p>
      <ContentVerticalTagRow variant="soft" />
    </div>
  ),
};

export const OnDarkSurface: Story = {
  parameters: { backgrounds: { default: 'ink' } },
  render: () => (
    <div className="dark flex flex-col gap-6 rounded-card bg-night-surface p-8 text-paper">
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-paper/60">
        On Ink Black — solid
      </p>
      <ContentVerticalTagRow variant="solid" />
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-paper/60">
        On Ink Black — soft
      </p>
      <ContentVerticalTagRow variant="soft" />
    </div>
  ),
};

/* ------------ Contrast verification (the bug we just fixed) ----------- */

/**
 * Smoke test for the regression where Physical Art rendered as
 * cream-on-cream in dark mode (the `--ink` token flips to a
 * light value). Both rows below should be identically readable.
 */
export const ContrastVerification: Story = {
  name: 'Contrast — light vs dark',
  render: () => (
    <div className="flex flex-col gap-6">
      <section className="rounded-card border border-border-clay bg-paper p-6">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-night-surface/60">
          Light theme — every tag must be readable
        </p>
        <div className="mt-4">
          <ContentVerticalTagRow variant="solid" />
        </div>
      </section>

      <section className="dark rounded-card border border-paper/15 bg-night-surface p-6">
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-paper/60">
          Dark theme — every tag must be readable (Physical Art is
          the regression case: cream pill, must keep dark text)
        </p>
        <div className="mt-4">
          <ContentVerticalTagRow variant="solid" />
        </div>
      </section>
    </div>
  ),
};

/* ------------ Per-vertical reference grid ------------ */

export const AllVerticals: Story = {
  render: () => (
    <div className="grid grid-cols-[max-content_max-content_max-content_max-content] items-center gap-x-4 gap-y-3">
      <span />
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Solid
      </span>
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Outline
      </span>
      <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-muted-foreground">
        Soft
      </span>

      {CONTENT_VERTICALS.map((vertical) => (
        <Row key={vertical.id} verticalId={vertical.id} label={vertical.label} />
      ))}
    </div>
  ),
};

function Row({
  verticalId,
  label,
}: {
  verticalId: (typeof CONTENT_VERTICALS)[number]['id'];
  label: string;
}) {
  return (
    <>
      <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-foreground-soft">
        {label}
      </span>
      <ContentVerticalTag vertical={verticalId} variant="solid" />
      <ContentVerticalTag vertical={verticalId} variant="outline" />
      <ContentVerticalTag vertical={verticalId} variant="soft" />
    </>
  );
}
