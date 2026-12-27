import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { act, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { AnimatedNumber } from './AnimatedNumber';

const initialIntersectionObserver = globalThis.IntersectionObserver;
const initialRequestAnimationFrame = globalThis.requestAnimationFrame;
const initialCancelAnimationFrame = globalThis.cancelAnimationFrame;
const initialMatchMedia = window.matchMedia;

let notifyObserver: IntersectionObserverCallback;
let pendingFrame: FrameRequestCallback | undefined;

/** Observer driven by the test. */
class FakeIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    notifyObserver = callback;
  }

  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}

const intersect = (isIntersecting: boolean) =>
  act(() =>
    notifyObserver(
      [
        { isIntersecting, boundingClientRect: { width: 40 } },
      ] as unknown as IntersectionObserverEntry[],
      {} as IntersectionObserver
    )
  );

const runFrame = (time: number) =>
  act(() => {
    const callback = pendingFrame;
    pendingFrame = undefined;
    callback?.(time);
  });

const getNumber = (container: HTMLElement) =>
  container.querySelector('span') as HTMLSpanElement;

describe('AnimatedNumber', () => {
  beforeEach(() => {
    pendingFrame = undefined;
    globalThis.IntersectionObserver =
      FakeIntersectionObserver as unknown as typeof IntersectionObserver;
    globalThis.requestAnimationFrame = (callback) => {
      pendingFrame = callback;
      return 1;
    };
    globalThis.cancelAnimationFrame = () => {
      pendingFrame = undefined;
    };
  });

  afterEach(() => {
    globalThis.IntersectionObserver = initialIntersectionObserver;
    globalThis.requestAnimationFrame = initialRequestAnimationFrame;
    globalThis.cancelAnimationFrame = initialCancelAnimationFrame;
    window.matchMedia = initialMatchMedia;
  });

  it('counts up from zero once on screen', () => {
    const { container } = render(<AnimatedNumber value={1200} />);
    const number = getNumber(container);

    // The final value stays in the DOM until the number is seen
    expect(number.textContent).toBe('1,200');
    expect(number.dataset.pending).toBe('');
    intersect(false);
    expect(number.textContent).toBe('1,200');

    intersect(true);
    expect(number.dataset.pending).toBeUndefined();
    expect(number.textContent).toBe('0');

    runFrame(0);
    runFrame(100);
    expect(number.textContent).toMatch(/^\d{3}$/);
    runFrame(5000);
    expect(number.textContent).toBe('1,200');
    expect(number.style.minWidth).toBe('');
  });

  it('keeps the decimals of the final value while it counts', () => {
    const { container } = render(
      <AnimatedNumber
        value={0.125}
        format={{ style: 'percent', maximumFractionDigits: 1 }}
      />
    );

    intersect(true);
    expect(getNumber(container).textContent).toBe('0.0%');
    runFrame(0);
    runFrame(5000);
    expect(getNumber(container).textContent).toBe('12.5%');
  });

  it('goes from the previous value to the new one', () => {
    const { container, rerender } = render(<AnimatedNumber value={10} />);
    intersect(true);
    runFrame(0);
    runFrame(5000);

    rerender(<AnimatedNumber value={20} />);
    expect(getNumber(container).textContent).toBe('10');
    runFrame(0);
    runFrame(5000);
    expect(getNumber(container).textContent).toBe('20');
  });

  it('shows the final value at once with reduced motion', () => {
    window.matchMedia = (() => ({
      matches: true,
    })) as unknown as typeof window.matchMedia;
    const { container } = render(<AnimatedNumber value={42} />);

    expect(getNumber(container).textContent).toBe('42');
    expect(getNumber(container).dataset.pending).toBeUndefined();
  });

  it('stays still when it is on screen at hydration', () => {
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = renderToString(<AnimatedNumber value={42} />);
    render(<AnimatedNumber value={42} />, { container, hydrate: true });

    intersect(true);
    expect(getNumber(container).textContent).toBe('42');
    expect(pendingFrame).toBeUndefined();
  });

  it('counts up after hydration when it was below the fold', () => {
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = renderToString(<AnimatedNumber value={42} />);
    render(<AnimatedNumber value={42} />, { container, hydrate: true });

    intersect(false);
    intersect(true);
    expect(getNumber(container).textContent).toBe('0');
  });
});
