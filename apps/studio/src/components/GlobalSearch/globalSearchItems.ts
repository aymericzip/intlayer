import { getCommandScore } from '@intlayer/design-system/command';
import type { IconComponent } from '@intlayer/design-system/icons';

export type GlobalSearchGroup =
  | 'pages'
  | 'dictionaries'
  | 'tables'
  | 'tags'
  | 'actions';

export type GlobalSearchItem = {
  /** Unique across groups; items sharing an id are listed once. */
  id: string;
  group: GlobalSearchGroup;
  label: string;
  /** Label of the page holding the item, shown before `label`. */
  parentLabel?: string;
  /** Extra terms the search may match. */
  keywords?: readonly string[];
  Icon?: IconComponent;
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

/** Keeps the first item of each id: sibling dictionaries share a key and a page. */
const getUniqueItems = (
  items: readonly GlobalSearchItem[]
): GlobalSearchItem[] => {
  const seenIds = new Set<string>();

  return items.filter(({ id }) => {
    if (seenIds.has(id)) return false;

    seenIds.add(id);
    return true;
  });
};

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
): GlobalSearchItem[] => {
  const uniqueItems = getUniqueItems(items);

  return GLOBAL_SEARCH_GROUPS.flatMap((group) =>
    uniqueItems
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
};
