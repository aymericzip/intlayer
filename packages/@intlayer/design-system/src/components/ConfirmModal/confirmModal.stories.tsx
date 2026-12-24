import type { Meta, StoryObj } from '@storybook/react';
import { ConfirmModal } from './ConfirmModal';

const meta: Meta<typeof ConfirmModal> = {
  title: 'Components/ConfirmModal',
  component: ConfirmModal,
  tags: ['autodocs'],
  args: {
    isOpen: true,
    title: 'Publish the changes?',
    confirmLabel: 'Publish',
  },
  argTypes: { onConfirm: { action: 'confirm' }, onClose: { action: 'close' } },
};

export default meta;
type Story = StoryObj<typeof ConfirmModal>;

export const Default: Story = {};

/** A deletion is confirmed by holding the button. */
export const Destructive: Story = {
  args: {
    title: 'Delete the project?',
    description: 'Its content is lost.',
    confirmLabel: 'Delete',
    isDestructive: true,
  },
};
