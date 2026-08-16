import type { Meta, StoryObj } from '@storybook/react';

import { WorkCard } from './WorkCard';

const meta: Meta<typeof WorkCard> = {
  title: 'Domain/WorkCard',
  component: WorkCard,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof WorkCard>;

export const Default: Story = {
  args: {
    title: 'Late Light Recordings',
    creatorName: 'Iris Halloran',
    medium: 'music_album',
    meta: '2025 · 12 tracks',
  },
  parameters: { layout: 'padded' },
  render: (args) => (
    <div className="w-72">
      <WorkCard {...args} />
    </div>
  ),
};

export const Print: Story = {
  args: {
    title: 'A Quiet Argument',
    creatorName: 'Saoirse Park',
    medium: 'print',
    meta: 'Edition 12 / 50',
  },
  render: (args) => (
    <div className="w-72">
      <WorkCard {...args} />
    </div>
  ),
};

export const Book: Story = {
  args: {
    title: 'Studio Notes, vol. III',
    creatorName: 'Kenji Mara',
    medium: 'book',
    meta: '184 pp · letterpress',
  },
  render: (args) => (
    <div className="w-72">
      <WorkCard {...args} />
    </div>
  ),
};
