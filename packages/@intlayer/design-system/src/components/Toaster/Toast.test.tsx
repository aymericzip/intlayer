import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from './Toast';

type HarnessProps = {
  onOpenChange: (open: boolean) => void;
  duration?: number;
};

const Harness = ({ onOpenChange, duration }: HarnessProps) => (
  <ToastProvider duration={duration}>
    <ToastViewport>
      <Toast onOpenChange={onOpenChange}>
        <ToastTitle>Saved</ToastTitle>
        <ToastAction>Undo</ToastAction>
        <ToastClose />
      </Toast>
    </ToastViewport>
  </ToastProvider>
);

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('closes itself after its duration', async () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} duration={1000} />);

    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(onOpenChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    // Lets the pending updates settle
    await act(async () => {});
  });

  test.each([
    { direction: 'ltr', offset: 200, isDismissed: true },
    { direction: 'ltr', offset: -200, isDismissed: false },
    { direction: 'rtl', offset: -200, isDismissed: true },
    { direction: 'rtl', offset: 200, isDismissed: false },
  ])(
    'swiped by $offset px in $direction: dismissed $isDismissed',
    async ({ direction, offset, isDismissed }) => {
      const onOpenChange = vi.fn();
      const { container } = render(<Harness onOpenChange={onOpenChange} />);
      const toast = container.querySelector('li') as HTMLLIElement;
      toast.style.direction = direction;

      const pointer = { pointerId: 1, button: 0, clientY: 0 };
      fireEvent.pointerDown(toast, { ...pointer, clientX: 300 });
      fireEvent.pointerMove(toast, { ...pointer, clientX: 300 + offset });
      fireEvent.pointerUp(toast, { ...pointer, clientX: 300 + offset });

      expect(onOpenChange.mock.calls).toEqual(isDismissed ? [[false]] : []);

      await act(async () => {});
    }
  );

  test('pauses its timer while the viewport is hovered', async () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <ToastProvider duration={1000}>
        <ToastViewport>
          <Toast onOpenChange={onOpenChange}>
            <ToastTitle>Saved</ToastTitle>
          </Toast>
        </ToastViewport>
      </ToastProvider>
    );
    const viewport = container.querySelector('ol') as HTMLOListElement;

    act(() => {
      vi.advanceTimersByTime(600);
    });
    fireEvent.pointerEnter(viewport);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.pointerLeave(viewport);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    // Lets the pending updates settle
    await act(async () => {});
  });

  test('closes from the close button, the action and Escape', async () => {
    const onOpenChange = vi.fn();
    const { unmount } = render(
      <Harness onOpenChange={onOpenChange} duration={Infinity} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    unmount();

    const onActionOpenChange = vi.fn();
    const action = render(
      <Harness onOpenChange={onActionOpenChange} duration={Infinity} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onActionOpenChange).toHaveBeenLastCalledWith(false);
    action.unmount();

    const onEscapeOpenChange = vi.fn();
    render(<Harness onOpenChange={onEscapeOpenChange} duration={Infinity} />);
    fireEvent.keyDown(screen.getByRole('listitem'), { key: 'Escape' });
    expect(onEscapeOpenChange).toHaveBeenLastCalledWith(false);

    // Lets the pending updates settle
    await act(async () => {});
  });
});
