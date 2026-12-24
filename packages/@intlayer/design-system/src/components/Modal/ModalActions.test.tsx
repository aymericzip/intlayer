import { afterEach, describe, expect, test, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal';
import { ModalActions } from './ModalActions';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    close: { value: 'Close' },
    cancel: Object.assign(['Cancel'], { value: 'Cancel' }),
  }),
}));

afterEach(cleanup);

describe('ModalActions', () => {
  test('closes the modal with a cancel button showing Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        <ModalActions />
      </Modal>
    );
    const cancelButton = screen.getByRole('button', { name: 'Cancel' });

    expect(cancelButton.getAttribute('aria-keyshortcuts')).toBe('Escape');
    fireEvent.click(cancelButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('does not show Escape for a custom cancel', () => {
    const onClose = vi.fn();
    const onCancel = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        <ModalActions onCancel={onCancel} cancelLabel="Back" />
      </Modal>
    );
    const cancelButton = screen.getByRole('button', { name: 'Back' });

    expect(cancelButton.getAttribute('aria-keyshortcuts')).toBeNull();
    fireEvent.click(cancelButton);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  test('has nothing to cancel outside of a modal', () => {
    render(<ModalActions>actions</ModalActions>);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('actions')).toBeTruthy();
  });

  test('stays in view only when the content of the modal scrolls', () => {
    const { rerender } = render(
      <Modal isOpen onClose={vi.fn()} padding="md">
        <ModalActions />
      </Modal>
    );
    const getActions = () =>
      screen.getByRole('button', { name: 'Cancel' }).parentElement;

    expect(getActions()?.className).toContain('sticky');

    rerender(
      <Modal isOpen onClose={vi.fn()}>
        <ModalActions />
      </Modal>
    );
    expect(getActions()?.className).not.toContain('sticky');
  });
});
