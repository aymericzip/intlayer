import { onMounted, onUnmounted, type Ref, readonly, ref } from 'vue';

/** Tells whether a request path loads the dictionary under watch. */
export type RequestMatcher = (path: string) => boolean;

/**
 * In production, the dynamic dictionaries a page renders are grouped into one
 * chunk per locale (`intlayer-<entry>-<locale>-<hash>.js`).
 */
const GROUPED_LOCALE_CHUNK = /\/intlayer-[^/]+-[a-z]{2}(-[A-Z]{2})?-[^/]+\.js$/;

/** Requests that load each dictionary of the card. */
export const REQUEST_MATCHERS = {
  'import-mode-static': (path) => path.includes('import-mode-static'),
  'import-mode-dynamic': (path) =>
    path.includes('import-mode-dynamic') ||
    (GROUPED_LOCALE_CHUNK.test(path) && !path.includes('import-mode-fetch')),
  'import-mode-fetch': (path) => path.includes('import-mode-fetch'),
} as const satisfies Record<string, RequestMatcher>;

/** Key of a dictionary shown by one of the mode panels. */
export type ModeDictionaryKey = keyof typeof REQUEST_MATCHERS;

/**
 * Paths of the network requests accepted by `matchesRequest`, such as the
 * chunks of a dynamic dictionary. Read from the Resource Timing API once
 * mounted, so the pre-rendered HTML and the hydration render match.
 */
export const useDictionaryRequests = (
  matchesRequest: RequestMatcher
): Readonly<Ref<readonly string[]>> => {
  const requestPaths = ref<string[]>([]);
  let observer: PerformanceObserver | undefined;

  const addEntries = (entries: PerformanceEntryList) => {
    const matchingPaths = entries
      .map((entry) => new URL(entry.name).pathname)
      .filter(matchesRequest);

    if (matchingPaths.length === 0) return;

    requestPaths.value = [
      ...new Set([...requestPaths.value, ...matchingPaths]),
    ];
  };

  onMounted(() => {
    addEntries(performance.getEntriesByType('resource'));

    observer = new PerformanceObserver((list) => addEntries(list.getEntries()));
    observer.observe({ type: 'resource' });
  });

  onUnmounted(() => observer?.disconnect());

  return readonly(requestPaths);
};
