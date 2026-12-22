import type {
  DatabaseTableAPI,
  DatabaseTableStatus,
  DatabaseTableStorage,
} from '@intlayer/backend-contract/database';

/** Statuses of a table, in filter order. */
export const TABLE_STATUSES: DatabaseTableStatus[] = [
  'active',
  'migrating',
  'archived',
];

/** Storages of a table, in filter order. */
export const TABLE_STORAGES: DatabaseTableStorage[] = [
  'shared',
  'dedicated',
  'migrating',
];

/** Translation state of a table: every locale complete, or not. */
export type TableTranslationState = 'complete' | 'incomplete';

/** Whether a table holds records. */
export type TableContentState = 'empty' | 'withRecords';

/** Filters of the list; an empty selection accepts every table. */
export type TableFilters = {
  tags: string[];
  statuses: DatabaseTableStatus[];
  storages: DatabaseTableStorage[];
  translations: TableTranslationState[];
  contents: TableContentState[];
};

/** No filter applied. */
export const EMPTY_TABLE_FILTERS: TableFilters = {
  tags: [],
  statuses: [],
  storages: [],
  translations: [],
  contents: [],
};

/** Number of filter values selected, shown on the filter button. */
export const countTableFilters = (filters: TableFilters): number =>
  Object.values(filters).reduce(
    (count: number, selection: string[]) => count + selection.length,
    0
  );

/**
 * Translation state of a table, `undefined` without translatable values.
 *
 * @param table - Table of the list.
 */
export const getTableTranslationState = (
  table: DatabaseTableAPI
): TableTranslationState | undefined => {
  const ratios = Object.values(table.translatedRatioByLocale ?? {});

  if (ratios.length === 0) return undefined;

  return ratios.every((ratio) => ratio >= 1) ? 'complete' : 'incomplete';
};

/** Whether a selection accepts a value; an empty selection accepts all. */
const accepts = <TValue>(selection: TValue[], value: TValue): boolean =>
  selection.length === 0 || selection.includes(value);

/**
 * Keeps the tables matching every filter: a table matches a tag filter when
 * it holds at least one of the selected tags.
 *
 * @param tables - Tables to filter.
 * @param filters - Selected values per filter.
 */
export const filterTables = (
  tables: DatabaseTableAPI[],
  filters: TableFilters
): DatabaseTableAPI[] =>
  tables.filter((table) => {
    const tableTags = table.options.tags ?? [];
    const translationState = getTableTranslationState(table);

    return (
      (filters.tags.length === 0 ||
        filters.tags.some((tag) => tableTags.includes(tag))) &&
      accepts(filters.statuses, table.status) &&
      accepts(filters.storages, table.storage) &&
      (filters.translations.length === 0 ||
        (translationState !== undefined &&
          filters.translations.includes(translationState))) &&
      accepts(filters.contents, table.recordCount > 0 ? 'withRecords' : 'empty')
    );
  });
