'use client';

import { moveToIndex, useSortable } from '@hooks/useSortable';
import type { LocalesValues } from 'intlayer';
import { useLocaleSwitcherContent } from './LocaleSwitcherContentContext';

/**
 * Reorders the selected locales by drag and drop, or with Alt + arrow keys.
 * The order is persisted in the locale switcher store, so every view (grid
 * columns, tree, tabs) follows it.
 *
 * @returns The props of `useSortable`; the ids of the items are the locales.
 */
export const useLocaleReorder = () => {
  const { setSelectedLocales } = useLocaleSwitcherContent();

  return useSortable({
    onMove: ({ itemId, index }) => {
      setSelectedLocales((previousLocales) =>
        moveToIndex(previousLocales, itemId as LocalesValues, index)
      );
      return itemId;
    },
  });
};
