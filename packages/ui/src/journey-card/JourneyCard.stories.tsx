import type { Meta, StoryObj } from '@storybook/react';

import { JourneyCard } from './JourneyCard';

const meta: Meta<typeof JourneyCard> = {
  title: 'Domain/JourneyCard',
  component: JourneyCard,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof JourneyCard>;

export const Default: Story = {
  args: {
    title: 'Notes from the dawn-room sessions',
    excerpt:
      'Six weeks of mornings in a borrowed kitchen, half-finished ideas, and one Steinway with a sticky D♯.',
    blockCount: 14,
    updated: 'Updated 3 days ago',
  },
  render: (args) => (
    <div className="w-[420px]">
      <JourneyCard {...args} />
    </div>
  ),
};
