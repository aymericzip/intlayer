// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, within } from '@testing-library/dom';
import { act, type ComponentProps } from 'react';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { ConfirmModal } from './ConfirmModal';

// jsdom has none, and the scroll area observes its size
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn();
    disconnect = vi.fn();
  }
);

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

const renderModal = (props: Partial<ComponentProps<typeof ConfirmModal>>) => {
  // A form is only submitted once attached to the document
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    act(() => root.unmount());
    container.remove();
  });
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  const onParentSubmit = vi.fn();

  // The modal only renders once an effect found its container
  act(() =>
    root.render(
      <IntlayerProvider locale="en">
        <div onSubmit={onParentSubmit}>
          <ConfirmModal
            isOpen
            onClose={onClose}
            onConfirm={onConfirm}
            title="Delete the table?"
            confirmLabel="Delete"
            {...props}
          />
        </div>
      </IntlayerProvider>
    )
  );

  // The modal renders in the body
  return { modal: within(document.body), onClose, onConfirm, onParentSubmit };
};

it('confirms without submitting the form of the page', () => {
  const { modal, onConfirm, onParentSubmit } = renderModal({});

  fireEvent.click(modal.getByRole('button', { name: 'Delete' }));

  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onParentSubmit).not.toHaveBeenCalled();
});

it('cancels without confirming', () => {
  const { modal, onClose, onConfirm } = renderModal({});

  fireEvent.click(modal.getByRole('button', { name: 'Cancel' }));

  expect(onClose).toHaveBeenCalledOnce();
  expect(onConfirm).not.toHaveBeenCalled();
});

it('unlocks the action once the expected text is typed', () => {
  const { modal, onConfirm } = renderModal({
    typedConfirmations: [{ expected: 'blogPost', label: 'Type' }],
  });
  const input = modal.getByRole('textbox');
  const form = input.closest('form') as HTMLFormElement;

  act(() => {
    fireEvent.change(input, { target: { value: 'blog' } });
  });
  fireEvent.submit(form);
  expect(onConfirm).not.toHaveBeenCalled();

  act(() => {
    fireEvent.change(input, { target: { value: 'blogPost' } });
  });
  fireEvent.submit(form);
  expect(onConfirm).toHaveBeenCalledOnce();
});

it('places the expected text inside the sentence', () => {
  const { modal } = renderModal({
    typedConfirmations: [
      { expected: 'me@example.com', label: (email) => <>Type {email} first</> },
    ],
  });

  expect(modal.getByLabelText('Type me@example.com first')).toBeTruthy();
});

it('blocks a second confirmation while the first one is pending', () => {
  const { modal, onConfirm } = renderModal({ isLoading: true });
  const confirmButton = modal.getByRole('button', { name: 'Delete' });

  expect(confirmButton).toHaveProperty('disabled', true);
  fireEvent.submit(confirmButton.closest('form') as HTMLFormElement);
  expect(onConfirm).not.toHaveBeenCalled();
});

it('shows the Enter shortcut unless the action is sensitive', () => {
  const { modal } = renderModal({ isDestructive: true });
  renderModal({
    isDestructive: true,
    isSensitive: true,
    confirmLabel: 'Delete all',
  });
  const getShortcut = (name: string) =>
    modal.getByRole('button', { name }).getAttribute('aria-keyshortcuts');

  expect(getShortcut('Delete')).toBe('Enter');
  expect(getShortcut('Delete all')).toBeNull();
});

it('shows the Enter shortcut once the expected text is typed', () => {
  const { modal } = renderModal({
    isSensitive: true,
    typedConfirmations: [{ expected: 'blogPost', label: 'Type' }],
  });
  const confirmButton = modal.getByRole('button', { name: 'Delete' });
  expect(confirmButton.getAttribute('aria-keyshortcuts')).toBeNull();

  act(() => {
    fireEvent.change(modal.getByRole('textbox'), {
      target: { value: 'blogPost' },
    });
  });
  expect(confirmButton.getAttribute('aria-keyshortcuts')).toBe('Enter');
});
