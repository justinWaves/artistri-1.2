import type { Meta, StoryObj } from '@storybook/react';

import { Surface } from './Surface';

const meta: Meta<typeof Surface> = {
  title: 'Primitives/Surface',
  component: Surface,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Surface>;

export const Variants: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <Surface variant="paper">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Paper
        </p>
        <p className="mt-2 text-sm">Default warm gallery panel.</p>
      </Surface>
      <Surface variant="canvas">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Canvas
        </p>
        <p className="mt-2 text-sm">Tertiary panels and quiet groupings.</p>
      </Surface>
      <Surface variant="glass">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Glass
        </p>
        <p className="mt-2 text-sm">Translucent + blurred floating surfaces.</p>
      </Surface>
      <Surface variant="night">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground/80">
          Night
        </p>
        <p className="mt-2 text-sm">Always-dark plum panel for media.</p>
      </Surface>
      <Surface variant="elevated" className="md:col-span-2">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Elevated
        </p>
        <p className="mt-2 text-sm">Soft brand shadow for hero cards.</p>
      </Surface>
    </div>
  ),
};
