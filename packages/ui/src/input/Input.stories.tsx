import type { Meta, StoryObj } from '@storybook/react';

import { FieldError, FieldHint } from './Field';
import { Input } from './Input';
import { Label } from './Label';

const meta: Meta<typeof Input> = {
  title: 'Primitives/Input',
  component: Input,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {
  render: () => (
    <div className="w-80 space-y-1.5">
      <Label htmlFor="email">Email</Label>
      <Input id="email" type="email" placeholder="you@studio.com" autoComplete="email" />
    </div>
  ),
};

export const WithHint: Story = {
  render: () => (
    <div className="w-80 space-y-1.5">
      <Label htmlFor="email-hint">Email</Label>
      <Input id="email-hint" type="email" aria-describedby="email-hint-help" />
      <FieldHint id="email-hint-help">We'll send a magic link.</FieldHint>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div className="w-80 space-y-1.5">
      <Label htmlFor="email-err">Email</Label>
      <Input
        id="email-err"
        type="email"
        defaultValue="not-an-email"
        invalid
        aria-describedby="email-err-msg"
      />
      <FieldError id="email-err-msg">That doesn't look like an email.</FieldError>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-80 space-y-1.5">
      <Label htmlFor="email-dis">Email</Label>
      <Input id="email-dis" type="email" disabled defaultValue="locked@studio.com" />
    </div>
  ),
};
