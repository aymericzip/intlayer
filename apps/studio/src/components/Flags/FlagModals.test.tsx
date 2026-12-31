// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, within } from '@testing-library/dom';
import type { ComponentProps } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import {
  ConfirmFlagChangeModal,
  type FlagChange,
} from './ConfirmFlagChangeModal';
import { DeleteFlagModal } from './DeleteFlagModal';

const deleteFlag = { mutate: vi.fn(), isPending: false };

vi.mock('@intlayer/design-system/api', () => ({
  useDeleteFlag: () => deleteFlag,
}));

beforeEach(() => {
  deleteFlag.mutate.mockClear();
  deleteFlag.isPending = false;
});

const change = {
  flag: { key: 'checkout', value: true },
  value: false,
} satisfies FlagChange;

const renderModals = ({
  flag = null,
  change = null,
  isUpdating = false,
  locale = 'en',
}: {
  flag?: ComponentProps<typeof DeleteFlagModal>['flag'];
  change?: FlagChange | null;
  isUpdating?: boolean;
  locale?: 'en' | 'ar';
} = {}) => {
  // A form is only submitted once attached to the document
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  const onClose = vi.fn();
  const mutate = vi.fn();
  flushSync(() =>
    root.render(
      <IntlayerProvider locale={locale}>
        <DeleteFlagModal flag={flag} onClose={onClose} />
        <ConfirmFlagChangeModal
          change={change}
          onClose={onClose}
          updateFlagValue={{ mutate, isPending: isUpdating }}
        />
      </IntlayerProvider>
    )
  );
  // The modals are rendered in a portal
  return { dialog: within(document.body), onClose, mutate };
};

it('keeps both confirmations closed without a pending action', () => {
  const { dialog } = renderModals();
  expect(dialog.queryByRole('dialog')).toBeNull();
});

it('shows the production change and submits the new value on confirmation', async () => {
  const { dialog, onClose, mutate } = renderModals({ change });
  expect(await dialog.findByText('Change a production flag?')).toBeTruthy();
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

it('deletes by key even when a separate update is pending', async () => {
  const { dialog, onClose, mutate } = renderModals({
    flag: { key: 'checkout', kind: 'code' },
    isUpdating: true,
  });
  expect(await dialog.findByText('Delete this feature flag?')).toBeTruthy();
  expect(dialog.getByRole('dialog').textContent).toContain(
    'Its value in this environment is lost.'
  );
  expect(dialog.getByText('checkout')).toBeTruthy();
  // Without a pointer, the deletion takes two presses
  const deleteButton = dialog.getByRole('button', { name: 'Delete the flag' });
  flushSync(() => fireEvent.click(deleteButton));
  expect(deleteFlag.mutate).not.toHaveBeenCalled();
  fireEvent.click(deleteButton);
  expect(deleteFlag.mutate).toHaveBeenCalledWith('checkout', {
    onSettled: onClose,
  });
  expect(mutate).not.toHaveBeenCalled();
});

it('keeps the flag key left-to-right and blocks a pending deletion', async () => {
  deleteFlag.isPending = true;
  const { dialog } = renderModals({
    flag: { key: 'checkout', kind: 'code' },
    locale: 'ar',
  });
  expect(await dialog.findByText('حذف علم الميزة هذا؟')).toBeTruthy();
  expect(dialog.getByText('checkout').dir).toBe('ltr');
  expect(dialog.getByRole('button', { name: 'حذف العلم' })).toHaveProperty(
    'disabled',
    true
  );
});

it('tells that a content flag gives its content back to the default', async () => {
  const { dialog } = renderModals({
    flag: { key: 'content.hero', kind: 'content' },
  });
  expect(await dialog.findByText('content.hero')).toBeTruthy();
  expect(dialog.getByRole('dialog').textContent).toContain(
    'its content goes back to the default variant'
  );
});

it('disables the confirmation while its update is pending', async () => {
  const { dialog } = renderModals({ change, isUpdating: true });
  expect(await dialog.findByRole('button', { name: 'Apply' })).toHaveProperty(
    'disabled',
    true
  );
});

it('cancels without submitting a change', async () => {
  const { dialog, onClose, mutate } = renderModals({ change });
  fireEvent.click(await dialog.findByRole('button', { name: 'Cancel' }));
  expect(onClose).toHaveBeenCalledOnce();
  expect(mutate).not.toHaveBeenCalled();
});
