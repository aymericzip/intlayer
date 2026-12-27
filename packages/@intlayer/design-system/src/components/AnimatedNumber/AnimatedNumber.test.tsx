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

/** Runs one frame every 50 ms, for the given duration. */
const runFrames = (duration: number) => {
  for (let time = 0; time <= duration; time += 50) runFrame(time);
};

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
    runFrames(5000);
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
    runFrames(5000);
    expect(getNumber(container).textContent).toBe('12.5%');
  });

  it('goes from the previous value to the new one', () => {
    const { container, rerender } = render(<AnimatedNumber value={10} />);
    intersect(true);
    runFrames(5000);

    rerender(<AnimatedNumber value={20} />);
    expect(getNumber(container).textContent).toBe('10');
    runFrames(5000);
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

  it('counts from the start value at hydration, then to each new value', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const markup = <AnimatedNumber value={880} startValue={99} />;
    container.innerHTML = renderToString(markup);
    expect(getNumber(container).textContent).toBe('99');

    const { rerender } = render(markup, { container, hydrate: true });
    // Longer than an update: the first count takes its full duration
    runFrames(600);
    expect(getNumber(container).textContent).not.toBe('880');
    runFrames(5000);
    expect(getNumber(container).textContent).toBe('880');

    rerender(<AnimatedNumber value={882} startValue={880} />);
    runFrames(5000);
    expect(getNumber(container).textContent).toBe('882');
  });

  it('skips the count from a start value with reduced motion', () => {
    window.matchMedia = (() => ({
      matches: true,
    })) as unknown as typeof window.matchMedia;
    const { container } = render(
      <AnimatedNumber value={880} startValue={99} />
    );

    expect(getNumber(container).textContent).toBe('880');
  });

  it('does not skip the count when a frame is late', () => {
    const { container } = render(<AnimatedNumber value={1000} />);
    intersect(true);
    runFrame(0);
    runFrame(3000);

    expect(Number(getNumber(container).textContent)).toBeLessThan(500);
  });
});
