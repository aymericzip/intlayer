// @vitest-environment jsdom
import { fireEvent, within } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { beforeEach, expect, it, onTestFinished, vi } from 'vitest';
import {
  FlagConfirmationModal,
  type PendingFlagAction,
} from './FlagConfirmationModal';

const deleteFlag = { mutate: vi.fn(), isPending: false };

vi.mock('@intlayer/design-system/api', () => ({
  useDeleteFlag: () => deleteFlag,
}));

vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({
    isOpen,
    title,
    children,
  }: {
    isOpen: boolean;
    title: ReactNode;
    children: ReactNode;
  }) =>
    isOpen ? (
      <dialog open>
        {title}
        {children}
      </dialog>
    ) : null,
}));

beforeEach(() => {
  deleteFlag.mutate.mockClear();
  deleteFlag.isPending = false;
});

const change = {
  type: 'update',
  flag: { key: 'checkout', value: true },
  value: false,
} satisfies PendingFlagAction;

const deletion = {
  type: 'delete',
  flag: { key: 'checkout' },
} satisfies PendingFlagAction;

const renderConfirmation = (action: PendingFlagAction, isPending = false) => {
  const container = document.createElement('div');
  const root = createRoot(container);
  onTestFinished(() => root.unmount());
  const onClose = vi.fn();
  const mutate = vi.fn();
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <FlagConfirmationModal
          action={action}
          onClose={onClose}
          updateFlagValue={{ mutate, isPending }}
        />
      </IntlayerProvider>
    )
  );
  return { dialog: within(container), onClose, mutate };
};

it('shows the production change and submits the new value on confirmation', () => {
  const { dialog, onClose, mutate } = renderConfirmation(change);
  expect(dialog.getByText('Change a production flag?')).toBeTruthy();
  expect(dialog.getByRole('dialog').textContent).toContain(
    'checkout: true → false'
  );
  fireEvent.click(dialog.getByRole('button', { name: 'Apply' }));
  expect(mutate).toHaveBeenCalledWith(
    { flagKey: 'checkout', value: false },
    { onSettled: onClose }
  );
  expect(deleteFlag.mutate).not.toHaveBeenCalled();
});

it('deletes by key even when a separate update is pending', () => {
  const { dialog, onClose, mutate } = renderConfirmation(deletion, true);
  expect(dialog.getByText('Delete this feature flag?')).toBeTruthy();
  fireEvent.click(dialog.getByRole('button', { name: 'Delete the flag' }));
  expect(deleteFlag.mutate).toHaveBeenCalledWith('checkout', {
    onSettled: onClose,
  });
  expect(mutate).not.toHaveBeenCalled();
});

it('disables the confirmation while its update is pending', () => {
  const { dialog } = renderConfirmation(change, true);
  expect(dialog.getByRole('button', { name: 'Apply' })).toHaveProperty(
    'disabled',
    true
  );
});

it('cancels without submitting a change', () => {
  const { dialog, onClose, mutate } = renderConfirmation(change);
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));
  expect(onClose).toHaveBeenCalledOnce();
  expect(mutate).not.toHaveBeenCalled();
});
