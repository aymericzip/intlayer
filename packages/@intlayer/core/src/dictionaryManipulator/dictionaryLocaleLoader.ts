import type { LocalesValues } from '@intlayer/types/module_augmentation';

/**
 * Loads the dictionaries of the page for a locale; returns `undefined` when
 * they are all in memory. Failed loads are ignored: the read surfaces them.
 */
export type DictionaryLocaleLoader = (
  locale: LocalesValues
) => Promise<unknown> | undefined;

let dictionaryLocaleLoader: DictionaryLocaleLoader | undefined;

/**
 * Registers what loads the page's dictionaries for a locale: set by the build,
 * which alone knows the dictionaries a pre-rendered page has not read yet.
 */
export const setDictionaryLocaleLoader = (
  loader: DictionaryLocaleLoader | undefined
): void => {
  dictionaryLocaleLoader = loader;
};

/** The loader set by the build, if any (see {@link setDictionaryLocaleLoader}). */
export const getDictionaryLocaleLoader = ():
  | DictionaryLocaleLoader
  | undefined => dictionaryLocaleLoader;
