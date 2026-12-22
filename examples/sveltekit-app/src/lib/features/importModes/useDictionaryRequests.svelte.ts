import { onMount } from 'svelte';

/** Tells whether a request path loads the dictionary under watch. */
export type RequestMatcher = (path: string) => boolean;

/**
 * Paths of the network requests accepted by `matchesRequest`, such as the
 * chunks of a dynamic dictionary. Read from the Resource Timing API.
 *
 * @param matchesRequest - Must be stable (declared outside the component).
 */
export const useDictionaryRequests = (matchesRequest: RequestMatcher) => {
  let requestPaths = $state.raw<string[]>([]);

  onMount(() => {
    const addEntries = (entries: PerformanceEntryList) => {
      const matchingPaths = entries
        .map((entry) => new URL(entry.name).pathname)
        .filter(matchesRequest);

      if (matchingPaths.length === 0) return;

      requestPaths = [...new Set([...requestPaths, ...matchingPaths])];
    };

    addEntries(performance.getEntriesByType('resource'));

    const observer = new PerformanceObserver((list) =>
      addEntries(list.getEntries())
    );
    observer.observe({ type: 'resource' });

    return () => observer.disconnect();
  });

  return () => requestPaths;
};
