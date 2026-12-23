import { useEffect, useState } from 'react';

const NEXT_CHUNK_PATTERN = /\/_next\/static\/.+\.js$/;

/** Source of the chunks already read, by path. */
const chunkSources = new Map<string, Promise<string>>();

/** Reads a chunk the page has loaded: it comes from the browser cache. */
const readChunkSource = (path: string): Promise<string> => {
  const source =
    chunkSources.get(path) ??
    fetch(path, { cache: 'force-cache' })
      .then((response) => response.text())
      .catch(() => '');

  chunkSources.set(path, source);

  return source;
};

/**
 * Whether a request loaded the dictionary. Next.js names its chunks with a
 * hash, so a chunk is recognized by the dictionary it holds.
 */
const isDictionaryRequest = async (
  path: string,
  dictionaryKey: string
): Promise<boolean> => {
  if (path.includes(dictionaryKey)) return true;
  if (!NEXT_CHUNK_PATTERN.test(path)) return false;

  return new RegExp(`key"?:\\s*"${dictionaryKey}"`).test(
    await readChunkSource(path)
  );
};

/** End of the first load: the chunks before it are the bundle of the page. */
const getPageLoadEnd = (): number => {
  const [navigation] = performance.getEntriesByType('navigation');

  return navigation instanceof PerformanceNavigationTiming
    ? navigation.loadEventEnd || Number.POSITIVE_INFINITY
    : 0;
};

/**
 * Paths of the network requests that loaded a dictionary after the page, such
 * as the chunk of a new locale. Read from the Resource Timing API.
 */
export const useDictionaryRequests = (dictionaryKey: string): string[] => {
  const [requestPaths, setRequestPaths] = useState<string[]>([]);

  useEffect(() => {
    let isCurrent = true;

    const addEntries = async (entries: PerformanceEntryList) => {
      const pageLoadEnd = getPageLoadEnd();
      const paths = [
        ...new Set(
          entries
            .filter((entry) => entry.startTime > pageLoadEnd)
            .map((entry) => new URL(entry.name).pathname)
        ),
      ];
      const matches = await Promise.all(
        paths.map((path) => isDictionaryRequest(path, dictionaryKey))
      );
      const matchingPaths = paths.filter((_path, index) => matches[index]);

      if (!isCurrent || matchingPaths.length === 0) return;

      setRequestPaths((previousPaths) => [
        ...new Set([...previousPaths, ...matchingPaths]),
      ]);
    };

    addEntries(performance.getEntriesByType('resource'));

    const observer = new PerformanceObserver((list) => {
      addEntries(list.getEntries());
    });
    observer.observe({ type: 'resource' });

    return () => {
      isCurrent = false;
      observer.disconnect();
    };
  }, [dictionaryKey]);

  return requestPaths;
};
