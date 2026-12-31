import type { Dictionary } from '@intlayer/types/dictionary';
import { fetchLive } from './liveFetch';
import {
  getLiveRevision,
  isDictionaryPayload,
  prepareLiveDictionary,
} from './liveStore';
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
 * Loads the chunk of a page rendered on a server, along with the live
 * dictionary when its key changed. Hydration reads the chunk (or what the
 * server sent), a component mounted by a navigation reads the live one.
 */
const loadHydratableDictionary = async (
  loadChunk: DictionaryLoader,
  key: string,
  locale: string,
  buildRevision: string
): Promise<Dictionary> => {
  const revision = getLiveRevision(key);

  if (revision === undefined || revision === buildRevision) return loadChunk();

  const [dictionary] = await Promise.all([
    loadChunk(),
    withTimeout(prepareLiveDictionary(key, locale, revision)),
  ]);

  return dictionary;
};

/**
 * Makes the loaders of a dynamic entry point load the live dictionary when its
 * key changed since the build, so the outdated content is never rendered:
 * - page rendered in the browser: instead of the chunk, which stays the
 *   fallback. The dictionary carries its live revision, so later changes go
 *   through the overlay (`readLiveDictionary`) as for a bundled one;
 * - page rendered on a server: with the chunk, which hydration needs.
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

  for (const [locale, loadChunk] of Object.entries(loaderMap)) {
    loaderMap[locale] = async () => {
      if (!startup || startup.isPrerendered) {
        return loadHydratableDictionary(loadChunk, key, locale, buildRevision);
      }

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
