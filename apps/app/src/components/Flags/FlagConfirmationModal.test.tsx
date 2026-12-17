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

const renderConfirmation = (
  action: PendingFlagAction | null,
  isPending = false,
  locale: 'en' | 'ar' = 'en'
) => {
  const container = document.createElement('div');
  const root = createRoot(container);
  onTestFinished(() => root.unmount());
  const onClose = vi.fn();
  const mutate = vi.fn();
  flushSync(() =>
    root.render(
      <IntlayerProvider locale={locale}>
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

it('keeps both confirmations closed without a pending action', () => {
  const { dialog } = renderConfirmation(null);
  expect(dialog.queryByRole('dialog')).toBeNull();
});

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
  expect(dialog.getByRole('dialog').textContent).toContain(
    'Its value in this environment is lost.'
  );
  expect(dialog.getByText('checkout')).toBeTruthy();
  fireEvent.click(dialog.getByRole('button', { name: 'Delete the flag' }));
  expect(deleteFlag.mutate).toHaveBeenCalledWith('checkout', {
    onSettled: onClose,
  });
  expect(mutate).not.toHaveBeenCalled();
});

it('keeps the flag key left-to-right and blocks a pending deletion', () => {
  deleteFlag.isPending = true;
  const { dialog } = renderConfirmation(deletion, false, 'ar');
  expect(dialog.getByText('حذف علم الميزة هذا؟')).toBeTruthy();
  expect(dialog.getByText('checkout').dir).toBe('ltr');
  expect(dialog.getByRole('button', { name: 'حذف العلم' })).toHaveProperty(
    'disabled',
    true
  );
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
