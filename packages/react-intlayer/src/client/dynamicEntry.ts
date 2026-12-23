import {
  type DynamicLoaderMap,
  getDynamicChunks,
  isQualifiedDynamicLoaderMap,
} from '@intlayer/core/dictionaryManipulator';
import { readTransferredDictionary } from './dynamicDictionaryTransfer';
import { getDynamicEntryLocale } from './dynamicEntryLocale';
import {
  hasDynamicEntry,
  peekDynamic,
  preloadDynamic,
  setDynamicChunkSource,
} from './useLoadDynamic';

// Every browser-side dynamic read of a page evaluates an entry point first, so
// the chunks the server streamed are readable before any component renders
setDynamicChunkSource(readTransferredDictionary);

/**
 * Runtime of the dynamic entry points a bundler made async (see
 * `addDynamicEntryAwait` in `@intlayer/config/dictionaryPreload`): resolves
 * once the provider locale's chunk of the dictionary is readable without
 * suspending, starting its load unless it was transferred or loaded already.
 *
 * Before the provider first renders, the locale is unknown and nothing is
 * awaited: on a first load, the server streamed the chunks the page reads.
 *
 * Nor is a load already started for the same chunk: an entry point evaluates
 * once, so another one started it — the `fetch` entry point, which imports this
 * one when the live server does not answer. Awaiting that load would make both
 * wait for each other forever.
 *
 * A qualified map (collection, variant) resolves nothing, since its chunk
 * depends on the call-site selector. Its entry point still calls this, so the
 * transfer reader registered above is part of the bundle.
 *
 * @param loaderMap - Default export of the generated entry point.
 * @param key - Dictionary key of the entry point.
 * @returns A promise to await, or `undefined` when nothing has to load.
 */
export const awaitDynamicEntry = (
  loaderMap: DynamicLoaderMap,
  key: string
): Promise<void> | undefined => {
  const locale = getDynamicEntryLocale();

  if (
    typeof window === 'undefined' ||
    !locale ||
    isQualifiedDynamicLoaderMap(loaderMap)
  ) {
    return undefined;
  }

  const [chunk] = getDynamicChunks(loaderMap, key, locale, undefined);

  if (
    !chunk ||
    hasDynamicEntry(chunk.cacheKey) ||
    peekDynamic(chunk.cacheKey) !== undefined
  ) {
    return undefined;
  }

  return preloadDynamic(chunk.cacheKey, chunk.loader);
};
