import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import type { ComponentProps } from 'react';
import { ConfirmModal } from './ConfirmModal';

// The real packages load the config and dictionaries (and esbuild) at import
vi.mock('intlayer', () => ({
  defaultLocale: 'en',
  locales: ['en'],
  getLocaleName: (locale: string) => locale,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    close: { value: 'Close' },
    label: { value: 'Copy content' },
    cancel: Object.assign(['Cancel'], { value: 'Cancel' }),
    hold: 'Hold',
    release: 'Release',
    pressAgain: 'Press again',
  }),
}));

const renderModal = (
  props: Partial<ComponentProps<typeof ConfirmModal>> = {}
) => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  const onParentSubmit = vi.fn();

  render(
    <div onSubmit={onParentSubmit}>
      <ConfirmModal
        isOpen
        onClose={onClose}
        onConfirm={onConfirm}
        title="Delete the table?"
        description="Its records are lost."
        confirmLabel="Delete"
        {...props}
      />
    </div>
  );

  return { onClose, onConfirm, onParentSubmit };
};

const getConfirmButton = () => screen.getByRole('button', { name: 'Delete' });

const advance = (durationMs: number) =>
  act(() => {
    vi.advanceTimersByTime(durationMs);
  });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ConfirmModal', () => {
  test('confirms without submitting the form of the page', () => {
    const { onConfirm, onParentSubmit } = renderModal();

    fireEvent.click(getConfirmButton());

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onParentSubmit).not.toHaveBeenCalled();
  });

  test('confirms with Enter and cancels with Escape from anywhere', () => {
    const { onClose, onConfirm } = renderModal();
    const dialog = screen.getByRole('dialog', { name: 'Delete the table?' });

    expect(document.activeElement).toBe(dialog);
    fireEvent.keyDown(dialog, { key: 'Enter' });
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('describes the dialog with its consequence', () => {
    renderModal();
    const describedBy = screen
      .getByRole('dialog')
      .getAttribute('aria-describedby');

    expect(document.getElementById(describedBy ?? '')?.textContent).toBe(
      'Its records are lost.'
    );
  });

  test('cancels without confirming', () => {
    const { onClose, onConfirm } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test('holds Enter to confirm a deletion', () => {
    const { onConfirm } = renderModal({ isDestructive: true });

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Enter' });
    expect(document.activeElement).toBe(getConfirmButton());
    advance(500);
    fireEvent.keyUp(getConfirmButton(), { key: 'Enter' });
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.keyDown(getConfirmButton(), { key: 'Enter' });
    advance(1000);
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.keyUp(getConfirmButton(), { key: 'Enter' });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('ignores the Enter press that opened the modal', () => {
    const { onConfirm } = renderModal({ isDestructive: true });

    fireEvent.keyDown(screen.getByRole('dialog'), {
      key: 'Enter',
      repeat: true,
    });
    advance(5000);

    expect(getConfirmButton().dataset.phase).toBe('idle');
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test('holds a sensitive action longer', () => {
    const { onConfirm } = renderModal({
      isDestructive: true,
      isSensitive: true,
    });

    fireEvent.pointerDown(getConfirmButton(), { button: 0 });
    advance(1100);
    expect(getConfirmButton().dataset.phase).toBe('pressing');
    advance(100);
    fireEvent.pointerUp(getConfirmButton());
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('confirms a red action without a long press when it is turned off', () => {
    const { onConfirm } = renderModal({
      isDestructive: true,
      isLongPress: false,
    });

    fireEvent.click(getConfirmButton());
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('unlocks the action once the expected text is typed', () => {
    const { onConfirm } = renderModal({
      typedConfirmations: [{ expected: 'blogPost', label: 'Type' }],
    });
    const input = screen.getByRole('textbox');
    const form = input.closest('form') as HTMLFormElement;

    fireEvent.change(input, { target: { value: 'blog' } });
    fireEvent.submit(form);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'blogPost' } });
    fireEvent.submit(form);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('copies the expected text without confirming', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    const { onConfirm } = renderModal({
      typedConfirmations: [{ expected: 'blogPost', label: 'Type' }],
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy content' }));
    });

    expect(writeText).toHaveBeenCalledWith('blogPost');
    expect(onConfirm).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  test('holds Enter from the field once the expected text is typed', () => {
    const { onConfirm } = renderModal({
      isDestructive: true,
      typedConfirmations: [{ expected: 'blogPost', label: 'Type' }],
    });
    const input = screen.getByRole('textbox');

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(getConfirmButton().dataset.phase).toBe('idle');

    fireEvent.change(input, { target: { value: 'blogPost' } });
    fireEvent.submit(input.closest('form') as HTMLFormElement);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: 'Enter' });
    advance(1000);
    fireEvent.keyUp(getConfirmButton(), { key: 'Enter' });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test('places the expected text inside the sentence', () => {
    renderModal({
      typedConfirmations: [
        {
          expected: 'me@example.com',
          label: (email) => <>Type {email} first</>,
        },
      ],
    });

    expect(screen.getByLabelText('Type me@example.com first')).toBeTruthy();
  });

  test('blocks a second confirmation while the first one is pending', () => {
    const { onConfirm } = renderModal({ isLoading: true });
    const confirmButton = getConfirmButton();

    expect(confirmButton).toHaveProperty('disabled', true);
    fireEvent.submit(confirmButton.closest('form') as HTMLFormElement);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
