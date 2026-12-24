import { searchItems } from '@utils/searchItems';
import {
  defaultLocale,
  getLocaleName,
  type LocalesValues,
  locales,
} from 'intlayer';
import { useCallback, useMemo, useState } from 'react';
import { useListKeyboardNavigation } from './useListKeyboardNavigation';

type MultilingualAvailableLocales = {
  locale: LocalesValues;
  englishName: string;
  currentLocaleName: string;
  ownLocaleName: string;
};

export const useLocaleSearch = (
  availableLocales: LocalesValues[] = locales,
  locale: LocalesValues = defaultLocale
) => {
  const multilingualAvailableLocales: MultilingualAvailableLocales[] = useMemo(
    () =>
      availableLocales.map((localeEl) => {
        const englishName = getLocaleName(localeEl, defaultLocale);
        const currentLocaleName = getLocaleName(localeEl, locale);
        const ownLocaleName = getLocaleName(localeEl, localeEl);
        return {
          locale: localeEl,
          englishName,
          currentLocaleName,
          ownLocaleName,
        };
      }),
    [locale, availableLocales]
  );

  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(
    () =>
      searchItems(multilingualAvailableLocales, searchQuery, (localeItem) => [
        localeItem.ownLocaleName,
        localeItem.englishName,
        localeItem.currentLocaleName,
        localeItem.locale,
      ]),
    [multilingualAvailableLocales, searchQuery]
  );

  // Arrow keys move the highlight while the search input keeps the focus, so
  // the user can keep typing, and Enter follows the highlighted locale link.
  const { highlightedIndex, resetHighlight, setItemElement, handleKeyDown } =
    useListKeyboardNavigation<HTMLLIElement>({
      itemCount: searchResults.length,
    });

  const handleSearch = useCallback(
    (query: string) => {
      resetHighlight();
      setSearchQuery(query);
    },
    [resetHighlight]
  );

  return {
    searchResults,
    handleSearch,
    highlightedIndex,
    highlightedLocale: searchResults[highlightedIndex]?.locale,
    setItemElement,
    handleKeyDown,
  };
};
