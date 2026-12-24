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
    release: 'Release',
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
  test('confirms on release once full', () => {
    const { button, onLongPress } = renderButton();

    fireEvent.pointerDown(button, { button: 0 });
    advance(1000);
    expect(screen.getByText('Release')).toBeTruthy();
    expect(onLongPress).not.toHaveBeenCalled();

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
    advance(1000);
    fireEvent.pointerLeave(button);
    fireEvent.pointerUp(button);
    expect(onLongPress).not.toHaveBeenCalled();

    fireEvent.pointerDown(button, { button: 0 });
    advance(1000);
    fireEvent.pointerUp(document.body);
    expect(button.dataset.phase).toBe('idle');
    expect(onLongPress).not.toHaveBeenCalled();
  });

  test('confirms with Space held', () => {
    const { button, onLongPress } = renderButton();

    // Prevented: the browser would click on the release
    expect(fireEvent.keyDown(button, { key: ' ' })).toBe(false);
    fireEvent.keyDown(button, { key: ' ', repeat: true });
    advance(1000);
    expect(fireEvent.keyUp(button, { key: ' ' })).toBe(false);

    expect(onLongPress).toHaveBeenCalledTimes(1);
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
