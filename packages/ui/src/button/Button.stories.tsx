import type { Meta, StoryObj } from '@storybook/react';

import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Primitives/Button',
  component: Button,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'outline',
        'ghost',
        'quiet',
        'support',
        'destructive',
      ],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: 'primary', children: 'Sign in' },
};

export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Apply as creator' },
};

export const Outline: Story = {
  args: { variant: 'outline', children: 'View Journey' },
};

export const Ghost: Story = {
  args: { variant: 'ghost', children: 'More' },
};

export const Quiet: Story = {
  args: { variant: 'quiet', children: 'Forgot password?' },
};

export const Support: Story = {
  args: { variant: 'support', children: 'Support creator' },
};

export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Remove from library' },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};
