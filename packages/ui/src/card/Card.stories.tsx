import type { Meta, StoryObj } from '@storybook/react';

import { Button } from '../button/Button';
import { Card, CardBody, CardEyebrow, CardFooter, CardHeader, CardTitle } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Primitives/Card',
  component: Card,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => (
    <Card className="w-[420px]">
      <CardHeader>
        <CardEyebrow>Album</CardEyebrow>
        <CardTitle>Late Light Recordings</CardTitle>
      </CardHeader>
      <CardBody>
        A patient half-hour of dawn-room jazz from a creator who builds
        records like rooms.
      </CardBody>
      <CardFooter>
        <span className="text-xs text-muted-foreground">3 editions</span>
        <Button size="sm" variant="ghost">
          Open
        </Button>
      </CardFooter>
    </Card>
  ),
};
