import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';

const getLocaleRank = (
  { locale }: Pick<Dictionary, 'locale'>,
  currentLocale: LocalesValues | undefined
): number => {
  if (!locale) return 1;

  return locale === currentLocale ? 0 : 2;
};

/**
 * Sorts the dictionaries of a key by relevance for the displayed locale: the
 * ones declared in it (`messages/fr.json`), the multilingual ones, then the
 * other locales, shown when the content is not translated.
 *
 * @example
 * sortDictionariesByLocale([{ key: 'nav', locale: 'en' }, { key: 'nav', locale: 'fr' }], 'fr');
 * // [{ key: 'nav', locale: 'fr' }, { key: 'nav', locale: 'en' }]
 */
export const sortDictionariesByLocale = <
  LocaleDictionary extends Pick<Dictionary, 'locale'>,
>(
  dictionaries: LocaleDictionary[],
  currentLocale: LocalesValues | undefined
): LocaleDictionary[] =>
  [...dictionaries].sort(
    (first, second) =>
      getLocaleRank(first, currentLocale) - getLocaleRank(second, currentLocale)
  );
