import type { Meta, StoryObj } from '@storybook/react';

import { Button } from '../button/Button';
import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'Primitives/EmptyState',
  component: EmptyState,
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof EmptyState>;

export const Library: Story = {
  args: {
    eyebrow: 'Your library',
    title: 'A shelf is waiting.',
    description:
      'Save the first piece you want to live with. Music, prints, books, dinners, films — your library belongs to you.',
    actions: <Button variant="primary">Browse Discover</Button>,
  },
};

export const CreatorPortal: Story = {
  args: {
    eyebrow: 'Studio',
    title: 'No releases yet.',
    description:
      'Publish a first Work — even unfinished — and the platform builds the rest of your release tooling around it.',
    actions: (
      <>
        <Button variant="primary">Start a Work</Button>
        <Button variant="ghost">Read the guide</Button>
      </>
    ),
  },
};
