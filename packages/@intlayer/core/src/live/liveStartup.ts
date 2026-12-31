import type { Dictionary } from '@intlayer/types/dictionary';
import { fetchLive } from './liveFetch';
import { getLiveRevision, isDictionaryPayload } from './liveStore';
import {
  getLiveDictionaryURL,
  getLiveSyncBaseURL,
  isServerEnvironment,
} from './liveSyncURL';
import type { LiveStartup } from './liveTypes';

/**
 * Global set by the inline script of `index.html` (see `vite-intlayer`). Only
 * pages rendered in the browser have it: a page rendered on a server hydrates
 * with what that server read.
 */
export const LIVE_STARTUP_GLOBAL = '__INTLAYER_LIVE_STARTUP__';

/** The first reads wait at most this long, from the page start, for `/state`. */
export const LIVE_STARTUP_STATE_TIMEOUT_MS = 300;

/**
 * A live dictionary slower than this gives way to its chunk, replaced later by
 * the overlay: some bindings mount the page once its dictionaries are loaded.
 */
export const LIVE_STARTUP_DICTIONARY_TIMEOUT_MS = 1000;

type StartupScope = typeof globalThis & {
  [LIVE_STARTUP_GLOBAL]?: LiveStartup;
};

type DictionaryLoader = () => Promise<Dictionary>;

/** Whether the content references other dictionaries through `nest()`. */
const hasNestedContent = (dictionary: Dictionary): boolean =>
  JSON.stringify(dictionary.content).includes('"$nest"');

/** Resolves to `undefined` when the promise takes too long. */
const withTimeout = <Value>(
  promise: Promise<Value>
): Promise<Value | undefined> => {
  let timer: ReturnType<typeof setTimeout>;

  return Promise.race([
    promise,
    new Promise<undefined>((resolve) => {
      timer = setTimeout(
        () => resolve(undefined),
        LIVE_STARTUP_DICTIONARY_TIMEOUT_MS
      );
    }),
  ]).finally(() => clearTimeout(timer));
};

const requestLiveDictionary = async (
  startup: LiveStartup,
  key: string,
  locale: string,
  revision: string
): Promise<Dictionary | undefined> => {
  const baseURL = getLiveSyncBaseURL();

  if (!baseURL) return undefined;

  const url = getLiveDictionaryURL(baseURL, key, locale, revision);
  const startedResponse = startup.responses[url];

  // A body is read once: a later load requests it again, from the HTTP cache
  startup.responses[url] = undefined;

  try {
    const response = await (startedResponse ??
      fetchLive(url, { cache: 'default' }));
    const payload: unknown = response?.ok ? await response.json() : undefined;

    return isDictionaryPayload(payload, key) ? payload : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Makes the loaders of a dynamic entry point load the live dictionary instead
 * of the chunk of the build when its key changed since: one request, and the
 * outdated content is never rendered. The chunk stays the fallback.
 *
 * The loaded dictionary carries its live revision, so later changes go through
 * the overlay (`readLiveDictionary`) as for a bundled one.
 *
 * @param loaderMap - Loader map of the entry point, changed in place.
 * @param key - The dictionary key.
 * @param buildRevision - Revision of the dictionary in the build.
 */
export const preferLiveDictionary = (
  loaderMap: Record<string, DictionaryLoader>,
  key: string,
  buildRevision: string
): void => {
  if (isServerEnvironment()) return;

  const startup = (globalThis as StartupScope)[LIVE_STARTUP_GLOBAL];

  if (!startup) return;

  for (const [locale, loadChunk] of Object.entries(loaderMap)) {
    loaderMap[locale] = async () => {
      if (startup.isPrerendered) return loadChunk();

      const revision =
        getLiveRevision(key) ?? (await startup.state)?.dictionaries?.[key];

      if (revision === undefined || revision === buildRevision) {
        return loadChunk();
      }

      const liveDictionary = await withTimeout(
        requestLiveDictionary(startup, key, locale, revision)
      );

      if (!liveDictionary) return loadChunk();
      if (!hasNestedContent(liveDictionary)) return liveDictionary;

      // `nest()` targets are only attached to the chunk
      const { nestedDictionaries } = await loadChunk();

      return nestedDictionaries
        ? { ...liveDictionary, nestedDictionaries }
        : liveDictionary;
    };
  }
};
