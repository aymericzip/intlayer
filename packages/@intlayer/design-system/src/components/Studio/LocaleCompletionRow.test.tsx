import { afterEach, describe, expect, it } from 'bun:test';
import { act, render } from '@testing-library/react';
import { LocaleCompletionRow } from './LocaleCompletionRow';

const initialIntersectionObserver = globalThis.IntersectionObserver;
const observerCallbacks: IntersectionObserverCallback[] = [];

/** Observer driven by the test. */
class FakeIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    observerCallbacks.push(callback);
  }

  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
}

describe('LocaleCompletionRow', () => {
  afterEach(() => {
    globalThis.IntersectionObserver = initialIntersectionObserver;
  });

  it('fills the bar once the row is on screen', () => {
    globalThis.IntersectionObserver =
      FakeIntersectionObserver as unknown as typeof IntersectionObserver;
    const { container } = render(
      <LocaleCompletionRow
        locale="fr"
        localeName="French"
        completionRate={0.8}
        hasMissingColumn={false}
      />
    );
    const bar = container.querySelector<HTMLElement>('[style*="width"]');

    expect(bar?.style.width).toBe('0px');
    act(() =>
      observerCallbacks.forEach((callback) =>
        callback(
          [
            { isIntersecting: true, boundingClientRect: { width: 100 } },
          ] as unknown as IntersectionObserverEntry[],
          {} as IntersectionObserver
        )
      )
    );
    expect(bar?.style.width).toBe('80%');
  });
});
