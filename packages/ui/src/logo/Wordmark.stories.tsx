import type { Meta, StoryObj } from '@storybook/react';

import { Wordmark } from './Wordmark';

const meta: Meta<typeof Wordmark> = {
  title: 'Brand/Wordmark',
  component: Wordmark,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['default', 'inverse', 'gradient'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg', 'hero'],
    },
    animated: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Wordmark>;

/**
 * Default solid foreground — for navbars, footers, and any context
 * where the wordmark should disappear into the surrounding text
 * color.
 */
export const StaticDefault: Story = {
  args: { tone: 'default', size: 'lg' },
};

/**
 * Inverse foreground — solid wordmark in the OTHER theme's
 * foreground color. Use on dark surfaces in light pages or vice
 * versa, when `tone="default"` would disappear.
 */
export const Inverse: Story = {
  args: { tone: 'inverse', size: 'lg' },
  decorators: [
    (Story) => (
      <div className="rounded-card bg-background-elev p-8">
        <Story />
      </div>
    ),
  ],
};

/**
 * Bold animated brand gradient — the canonical hero treatment.
 * Used on the root `/` gateway and the `/signup` gateway. Honors
 * `prefers-reduced-motion` (the gradient stays, the drift stops).
 */
export const AnimatedGradient: Story = {
  args: { tone: 'gradient', size: 'hero', animated: true },
};

/**
 * Same gradient, animation suppressed by the caller. Use when the
 * surrounding context already has a lot of motion (e.g. preview
 * crossfades) or for marketing screenshots.
 */
export const StaticGradient: Story = {
  args: { tone: 'gradient', size: 'hero', animated: false },
};

/**
 * Side-by-side preview — confirms light vs dark gradient palettes
 * (ink/red/violet on cream vs ivory/coral/red/violet on ink). The
 * dark slot inverts via `.dark` so palette swaps are visible
 * without a Storybook theme toggle.
 */
export const Palette: Story = {
  render: (args) => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="rounded-card bg-background p-10">
        <Wordmark {...args} className="h-14" />
      </div>
      <div className="dark rounded-card bg-background p-10">
        <Wordmark {...args} className="h-14" />
      </div>
    </div>
  ),
  args: { tone: 'gradient', size: 'lg', animated: false },
};
