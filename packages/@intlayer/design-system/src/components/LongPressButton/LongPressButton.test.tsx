import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { LongPressButton } from './LongPressButton';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    hold: 'Hold',
    pressAgain: 'Press again',
  }),
}));

const renderButton = (isDisabled = false) => {
  const onLongPress = vi.fn();
  const getElement = (disabled: boolean) => (
    <LongPressButton
      label="Delete"
      onLongPress={onLongPress}
      disabled={disabled}
    >
      Delete
    </LongPressButton>
  );
  const { rerender } = render(getElement(isDisabled));

  return {
    button: screen.getByRole('button', { name: 'Delete' }),
    onLongPress,
    disable: () => rerender(getElement(true)),
  };
};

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

describe('LongPressButton', () => {
  test('confirms once full, without waiting for the release', () => {
    const { button, onLongPress } = renderButton();

    fireEvent.pointerDown(button, { button: 0 });
    advance(999);
    expect(onLongPress).not.toHaveBeenCalled();
    advance(1);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(button.dataset.phase).toBe('complete');

    advance(5000);
    fireEvent.pointerUp(button);
    // The browser clicks after the release
    fireEvent.click(button, { detail: 1 });
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(button.dataset.phase).toBe('idle');
  });

  test('does nothing of a short click', () => {
    const { button, onLongPress } = renderButton();

    fireEvent.pointerDown(button, { button: 0 });
    advance(900);
    fireEvent.pointerUp(button);
    fireEvent.click(button, { detail: 1 });
    advance(5000);

    expect(button.dataset.phase).toBe('idle');
    expect(onLongPress).not.toHaveBeenCalled();
  });

  test('cancels when the pointer leaves or is released elsewhere', () => {
    const { button, onLongPress } = renderButton();

    fireEvent.pointerDown(button, { button: 0 });
    advance(900);
    fireEvent.pointerLeave(button);
    advance(1000);
    fireEvent.pointerUp(button);
    expect(onLongPress).not.toHaveBeenCalled();

    fireEvent.pointerDown(button, { button: 0 });
    advance(900);
    fireEvent.pointerUp(document.body);
    advance(1000);
    expect(button.dataset.phase).toBe('idle');
    expect(onLongPress).not.toHaveBeenCalled();
  });

  test('confirms with Space held', () => {
    const { button, onLongPress } = renderButton();

    // Prevented: the browser would click on the release
    expect(fireEvent.keyDown(button, { key: ' ' })).toBe(false);
    fireEvent.keyDown(button, { key: ' ', repeat: true });
    advance(1000);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyUp(button, { key: ' ' })).toBe(false);

    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(button.dataset.phase).toBe('idle');
  });

  test('ignores the key still held once confirmed, wherever the focus is', () => {
    const { button } = renderButton();
    const pressOutside = (repeat: boolean) =>
      fireEvent.keyDown(document.body, { key: 'Enter', repeat });

    fireEvent.keyDown(button, { key: 'Enter' });
    advance(1000);
    // The modal closes
    cleanup();
    expect(pressOutside(true)).toBe(false);

    fireEvent.keyUp(document.body, { key: 'Enter' });
    expect(pressOutside(false)).toBe(true);
    expect(pressOutside(true)).toBe(true);
  });

  test('confirms with two clicks of an assistive technology', () => {
    const { button, onLongPress } = renderButton();

    fireEvent.click(button, { detail: 0 });
    expect(screen.getByText('Press again')).toBeTruthy();
    advance(5000);
    expect(button.dataset.phase).toBe('idle');

    fireEvent.click(button, { detail: 0 });
    fireEvent.click(button, { detail: 0 });
    expect(onLongPress).toHaveBeenCalledTimes(1);
  });

  test('cancels once disabled', () => {
    const { button, onLongPress, disable } = renderButton();

    fireEvent.pointerDown(button, { button: 0 });
    disable();
    advance(1000);
    fireEvent.pointerUp(button);

    expect(button.dataset.phase).toBe('idle');
    expect(onLongPress).not.toHaveBeenCalled();
  });

  test('shows its instruction to screen readers', () => {
    const { button } = renderButton();
    const hintId = button.getAttribute('aria-describedby') ?? '';

    expect(document.getElementById(hintId)?.textContent).toBe('Hold');
  });
});
