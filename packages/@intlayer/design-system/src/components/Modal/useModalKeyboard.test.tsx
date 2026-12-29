import { afterEach, describe, expect, test, vi } from 'bun:test';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { z } from 'zod/mini';
import { Form, FormButton, FormInput, useForm } from '../Form';
import { SwitchSelector } from '../SwitchSelector';
import { Modal } from './Modal';

// The real packages load the config and dictionaries (and esbuild) at import
vi.mock('intlayer', () => ({
  defaultLocale: 'en',
  locales: ['en'],
  getLocaleName: (locale: string) => locale,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    close: { value: 'Close' },
    cancel: Object.assign(['Cancel'], { value: 'Cancel' }),
  }),
}));

afterEach(cleanup);

const pressKey = (key: string, options: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.activeElement ?? document.body, {
    key,
    ...options,
  });

const Schema = z.object({ name: z.string().check(z.minLength(3)) });

const FormModal = ({
  onSave,
  isSubmittedOnEnter,
}: {
  onSave: () => void;
  isSubmittedOnEnter?: boolean;
}) => {
  const form = useForm(Schema);

  return (
    <Modal isOpen title="Create" isSubmittedOnEnter={isSubmittedOnEnter}>
      <Form form={form} onSubmitSuccess={onSave}>
        <FormInput name="name" label="Name" />
        <SwitchSelector defaultValue={true} />
        <FormButton type="submit" label="Save">
          Save
        </FormButton>
      </Form>
    </Modal>
  );
};

const ToggledModal = ({ onClose }: { onClose?: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        open
      </button>
      <Modal
        isOpen={isOpen}
        title="Outer"
        onClose={() => {
          setIsOpen(false);
          onClose?.();
        }}
      >
        <button type="button">first</button>
        <button type="button">last</button>
      </Modal>
    </>
  );
};

describe('useModalKeyboard', () => {
  test('focuses the field again when the browser refuses it at first', async () => {
    // A CSS transition keeps the field hidden for the frame showing the modal
    const focus = vi
      .spyOn(HTMLInputElement.prototype, 'focus')
      .mockImplementationOnce(() => {});

    render(<FormModal onSave={vi.fn()} />);
    const nameInput = document.querySelector('input');

    expect(document.activeElement).not.toBe(nameInput);
    await waitFor(() => expect(document.activeElement).toBe(nameInput));
    focus.mockRestore();
  });

  test('names the dialog, moves focus in, and gives it back on close', async () => {
    render(<ToggledModal />);
    const openButton = screen.getByText('open');
    openButton.focus();
    fireEvent.click(openButton);

    const dialog = screen.getByRole('dialog', { name: 'Outer' });
    expect(document.activeElement).toBe(dialog);

    pressKey('Escape');
    expect(document.activeElement).toBe(openButton);

    // Lets the pending updates settle
    await act(async () => {});
  });

  test('wraps Tab at both ends', () => {
    render(<ToggledModal />);
    fireEvent.click(screen.getByText('open'));
    const closeButton = screen.getByRole('button', { name: 'Close' });

    pressKey('Tab');
    expect(document.activeElement).toBe(closeButton);

    pressKey('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText('last'));

    pressKey('Tab');
    expect(document.activeElement).toBe(closeButton);
  });

  test('closes only the modal on top with Escape', () => {
    const onCloseOuter = vi.fn();
    const onCloseInner = vi.fn();
    const renderModals = (isInnerOpen: boolean) => (
      <>
        <Modal isOpen title="Outer" onClose={onCloseOuter}>
          outer
        </Modal>
        <Modal isOpen={isInnerOpen} title="Inner" onClose={onCloseInner}>
          inner
        </Modal>
      </>
    );
    const { rerender } = render(renderModals(false));
    rerender(renderModals(true));

    pressKey('Escape');

    expect(onCloseInner).toHaveBeenCalledTimes(1);
    expect(onCloseOuter).not.toHaveBeenCalled();
  });

  test('shows the shortcut and submits on Enter once the form is valid', async () => {
    const onSave = vi.fn();
    render(<FormModal onSave={onSave} />);
    const input = screen.getByRole('textbox');
    const saveButton = screen.getByRole('button', { name: 'Save' });

    expect(document.activeElement).toBe(input);
    expect(saveButton.getAttribute('aria-keyshortcuts')).toBeNull();

    fireEvent.change(input, { target: { value: 'valid' } });
    expect(saveButton.getAttribute('aria-keyshortcuts')).toBe('Enter');
    // Not prevented: the browser submits the form
    expect(pressKey('Enter')).toBe(true);

    screen.getByRole('dialog').focus();
    pressKey('Enter', { repeat: true });
    pressKey('Enter');
    await vi.waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));

    // Lets the pending updates settle
    await act(async () => {});
  });

  test('submits from the selected choice of a switch only', async () => {
    const onSave = vi.fn();
    render(<FormModal onSave={onSave} />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'valid' },
    });

    // Not prevented: the browser selects the choice
    screen.getByRole('tab', { name: 'Off' }).focus();
    expect(pressKey('Enter')).toBe(true);
    expect(onSave).not.toHaveBeenCalled();

    screen.getByRole('tab', { name: 'On' }).focus();
    expect(pressKey('Enter')).toBe(false);
    await vi.waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));

    // Lets the pending updates settle
    await act(async () => {});
  });

  test('ignores Enter for a sensitive modal', () => {
    const onSave = vi.fn();
    render(<FormModal onSave={onSave} isSubmittedOnEnter={false} />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'valid' },
    });

    expect(
      screen
        .getByRole('button', { name: 'Save' })
        .getAttribute('aria-keyshortcuts')
    ).toBeNull();

    screen.getByRole('dialog').focus();
    expect(pressKey('Enter')).toBe(true);
    expect(onSave).not.toHaveBeenCalled();
  });
});
