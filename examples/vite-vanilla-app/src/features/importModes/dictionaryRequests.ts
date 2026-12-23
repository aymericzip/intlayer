/** Tells whether a request path loads the dictionary under watch. */
export type RequestMatcher = (path: string) => boolean;

/**
 * Follows the network requests accepted by `matchesRequest`, such as the
 * chunks of a dynamic dictionary, with the Resource Timing API.
 *
 * @param onChange - Called with every matching path so far, on each new one.
 * @returns Stops following.
 */
export const watchDictionaryRequests = (
  matchesRequest: RequestMatcher,
  onChange: (requestPaths: string[]) => void
): (() => void) => {
  const requestPaths = new Set<string>();

  const addEntries = (entries: PerformanceEntryList): void => {
    const previousSize = requestPaths.size;

    for (const entry of entries) {
      const { pathname } = new URL(entry.name);

      if (matchesRequest(pathname)) requestPaths.add(pathname);
    }

    if (requestPaths.size !== previousSize) onChange([...requestPaths]);
  };

  addEntries(performance.getEntriesByType('resource'));

  const observer = new PerformanceObserver((list) =>
    addEntries(list.getEntries())
  );
  observer.observe({ type: 'resource' });

  return () => observer.disconnect();
};
