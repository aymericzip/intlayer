import { afterEach, describe, expect, it } from 'bun:test';
import { act, render, screen } from '@testing-library/react';
import { useHasBecomeVisible } from './useHasBecomeVisible';

const initialIntersectionObserver = globalThis.IntersectionObserver;

/** Observer driven by the test; keeps the last callback and options. */
class FakeIntersectionObserver {
  static callback: IntersectionObserverCallback;
  static options: IntersectionObserverInit | undefined;

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit
  ) {
    FakeIntersectionObserver.callback = callback;
    FakeIntersectionObserver.options = options;
  }

  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}

const intersect = (isIntersecting: boolean) =>
  act(() =>
    FakeIntersectionObserver.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      {} as IntersectionObserver
    )
  );

const Probe = () => {
  const { elementRef, hasBecomeVisible } =
    useHasBecomeVisible<HTMLDivElement>('600px');

  return (
    <div ref={elementRef} data-testid="probe">
      {String(hasBecomeVisible)}
    </div>
  );
};

describe('useHasBecomeVisible', () => {
  afterEach(() => {
    globalThis.IntersectionObserver = initialIntersectionObserver;
  });

  it('waits for the element to come near the viewport, then stays true', () => {
    globalThis.IntersectionObserver =
      FakeIntersectionObserver as unknown as typeof IntersectionObserver;
    render(<Probe />);
    const probe = screen.getByTestId('probe');

    expect(FakeIntersectionObserver.options?.rootMargin).toBe('600px');
    intersect(false);
    expect(probe.textContent).toBe('false');
    intersect(true);
    expect(probe.textContent).toBe('true');
  });
});
