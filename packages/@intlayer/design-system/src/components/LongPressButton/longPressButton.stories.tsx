import type { Meta, StoryObj } from '@storybook/react';
import { LongPressButton } from './LongPressButton';

const meta: Meta<typeof LongPressButton> = {
  title: 'Components/LongPressButton',
  component: LongPressButton,
  tags: ['autodocs'],
  args: { label: 'Delete', children: 'Delete' },
  argTypes: { onLongPress: { action: 'longPress' } },
};

export default meta;
type Story = StoryObj<typeof LongPressButton>;

export const Default: Story = {};

/** Longer hold, for what cannot be recovered. */
export const Sensitive: Story = { args: { durationMs: 1200 } };

export const Disabled: Story = { args: { disabled: true } };
