import type { Meta, StoryObj } from '@storybook/react';

import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'Primitives/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Badge>;

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="medium">Music</Badge>
      <Badge variant="verified">Verified</Badge>
      <Badge variant="provenance">Edition 12 / 50</Badge>
      <Badge variant="journey">Journey</Badge>
      <Badge variant="credit">Credits enabled</Badge>
      <Badge variant="venue">Venue</Badge>
      <Badge variant="curator">Curator</Badge>
      <Badge variant="collector">Collector</Badge>
      <Badge variant="status">Live</Badge>
    </div>
  ),
};
