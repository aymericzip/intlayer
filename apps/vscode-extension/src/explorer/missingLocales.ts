import { getMissingLocalesContentFromDictionary } from '@intlayer/core/plugins';
import type { Dictionary, IntlayerConfig } from '@intlayer/types';
import type { Locale } from '@intlayer/types/allLocales';

type InternationalizationLocales = Pick<
  IntlayerConfig['internationalization'],
  'locales' | 'requiredLocales'
>;

/** Locales a dictionary lacks content for. */
export type MissingLocales = {
  /** Every missing locale, in the order of the configuration. */
  all: Locale[];
  /** Those the project requires. */
  required: Locale[];
};

/**
 * Missing locales per dictionary object. The dictionary cache returns the same
 * object until its file changes, so an unchanged dictionary is checked once.
 */
const missingLocalesCache = new WeakMap<
  Dictionary,
  { localesKey: string; missingLocales: Locale[] }
>();

const getCachedMissingLocales = (
  dictionary: Dictionary,
  locales: Locale[]
): Locale[] => {
  const localesKey = locales.join();
  const cached = missingLocalesCache.get(dictionary);

  if (cached?.localesKey === localesKey) return cached.missingLocales;

  const missingLocales = getMissingLocalesContentFromDictionary(
    dictionary,
    locales
  );

  missingLocalesCache.set(dictionary, { localesKey, missingLocales });

  return missingLocales;
};

/**
 * Locales missing from a dictionary key, by the rules of `intlayer test`:
 * each multilingual declaration is checked on its own, per-locale ones once
 * merged.
 *
 * @param dictionaries - Unmerged dictionaries of the key.
 * @param mergedDictionaries - Merged build of the key, when it exists.
 */
export const getMissingLocales = (
  dictionaries: Dictionary[],
  mergedDictionaries: Dictionary[],
  { locales, requiredLocales }: InternationalizationLocales
): MissingLocales => {
  const checkedDictionaries = [
    ...dictionaries.filter(({ locale }) => !locale),
    ...(dictionaries.some(({ locale }) => locale) ? mergedDictionaries : []),
  ];
  const missingLocales = new Set(
    checkedDictionaries.flatMap((dictionary) =>
      getCachedMissingLocales(dictionary, locales)
    )
  );
  const all = locales.filter((locale) => missingLocales.has(locale));

  return {
    all,
    required: all.filter((locale) =>
      (requiredLocales ?? locales).includes(locale)
    ),
  };
};
