import { getCommandScore } from '@intlayer/design-system/command';
import type { LucideIcon } from 'lucide-react';

export type GlobalSearchGroup =
  | 'pages'
  | 'dictionaries'
  | 'tables'
  | 'tags'
  | 'actions';

export type GlobalSearchItem = {
  /** Unique across groups. */
  id: string;
  group: GlobalSearchGroup;
  label: string;
  /** Extra terms the search may match. */
  keywords?: readonly string[];
  Icon?: LucideIcon;
  /** Destination, rendered as a real link when set. */
  href?: string;
  onSelect: () => void;
};

/** Display order of the result groups. */
export const GLOBAL_SEARCH_GROUPS: readonly GlobalSearchGroup[] = [
  'pages',
  'actions',
  'dictionaries',
  'tables',
  'tags',
];

/** Cap per group, so thousands of dictionaries never reach the DOM. */
export const MAX_ITEMS_PER_GROUP = 8;

/**
 * Items matching the search, best match first, at most `maxItemsPerGroup` per
 * group. An empty search keeps the original order.
 *
 * @example
 * filterGlobalSearchItems(items, 'dic'); // [{ id: 'page:dictionaries', … }]
 */
export const filterGlobalSearchItems = (
  items: readonly GlobalSearchItem[],
  search: string,
  maxItemsPerGroup: number = MAX_ITEMS_PER_GROUP
): GlobalSearchItem[] =>
  GLOBAL_SEARCH_GROUPS.flatMap((group) =>
    items
      .filter((item) => item.group === group)
      .map((item) => ({
        item,
        score: getCommandScore(item.label, search, item.keywords),
      }))
      .filter(({ score }) => score > 0)
      .sort((first, second) => second.score - first.score)
      .slice(0, maxItemsPerGroup)
      .map(({ item }) => item)
  );
