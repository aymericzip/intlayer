import { afterNextRender, DestroyRef, inject, signal } from '@angular/core';

/** Tells whether a request path loads the dictionary under watch. */
export type RequestMatcher = (path: string) => boolean;

/**
 * Paths of the network requests accepted by `matchesRequest`, such as the
 * chunks of a dynamic dictionary, read from the Resource Timing API. Call it
 * in a constructor or a field initializer.
 */
export const injectDictionaryRequests = (matchesRequest: RequestMatcher) => {
  const requestPaths = signal<string[]>([]);
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const addEntries = (entries: PerformanceEntryList) => {
      const matchingPaths = entries
        .map((entry) => new URL(entry.name).pathname)
        .filter(matchesRequest);

      if (matchingPaths.length === 0) return;

      requestPaths.update((previousPaths) => [
        ...new Set([...previousPaths, ...matchingPaths]),
      ]);
    };

    addEntries(performance.getEntriesByType('resource'));

    const observer = new PerformanceObserver((list) =>
      addEntries(list.getEntries())
    );
    observer.observe({ type: 'resource' });
    destroyRef.onDestroy(() => observer.disconnect());
  });

  return requestPaths.asReadonly();
};
