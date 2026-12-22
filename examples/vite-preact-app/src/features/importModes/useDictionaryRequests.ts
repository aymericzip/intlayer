import { useEffect, useState } from 'preact/hooks';

/** Tells whether a request path loads the dictionary under watch. */
export type RequestMatcher = (path: string) => boolean;

/**
 * Paths of the network requests accepted by `matchesRequest`, such as the
 * chunks of a dynamic dictionary. Read from the Resource Timing API.
 *
 * @param matchesRequest - Must be stable (declared outside the component).
 */
export const useDictionaryRequests = (
  matchesRequest: RequestMatcher
): string[] => {
  const [requestPaths, setRequestPaths] = useState<string[]>([]);

  useEffect(() => {
    const addEntries = (entries: PerformanceEntryList) => {
      const matchingPaths = entries
        .map((entry) => new URL(entry.name).pathname)
        .filter(matchesRequest);

      if (matchingPaths.length === 0) return;

      setRequestPaths((previousPaths) => [
        ...new Set([...previousPaths, ...matchingPaths]),
      ]);
    };

    addEntries(performance.getEntriesByType('resource'));

    const observer = new PerformanceObserver((list) =>
      addEntries(list.getEntries())
    );
    observer.observe({ type: 'resource' });

    return () => observer.disconnect();
  }, [matchesRequest]);

  return requestPaths;
};
