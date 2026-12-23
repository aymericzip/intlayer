import {
  type DictionaryLocaleLoader,
  getDictionaryLocaleLoader,
} from '@intlayer/core/dictionaryManipulator';
import type { LocalesValues } from '@intlayer/types/module_augmentation';

/** One load per dictionary entry read so far through the dynamic path. */
const contentLoads = new Map<string, DictionaryLocaleLoader>();

/**
 * Records how to load a dictionary entry the page read, for any locale.
 *
 * @param readId - Dictionary key and selector; a later call replaces it.
 * @param load - Loads the entry, or returns `undefined` when it is in memory.
 */
export const registerLocaleContentLoad = (
  readId: string,
  load: DictionaryLocaleLoader
): void => {
  contentLoads.set(readId, load);
};

/**
 * Loads the content the page needs to render in `locale`, in parallel.
 * Browser only: a server render reads its content for each page.
 *
 * @returns A promise that never rejects, or `undefined` when nothing is
 *   missing and the page can switch right away.
 */
export const loadLocaleContent = (
  locale: LocalesValues
): Promise<unknown> | undefined => {
  if (typeof window === 'undefined') return undefined;

  const pendingLoads = [getDictionaryLocaleLoader(), ...contentLoads.values()]
    .map((load) => load?.(locale))
    .filter((load) => load !== undefined);

  return pendingLoads.length > 0 ? Promise.allSettled(pendingLoads) : undefined;
};
