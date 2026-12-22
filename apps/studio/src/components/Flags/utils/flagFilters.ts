import type { FlagAPI } from '@intlayer/backend-contract/flag';

/** Types a flag can have, in filter order. */
export const FLAG_TYPES = [
  'boolean',
  'string',
] as const satisfies readonly FlagAPI['type'][];

/** Whether the value still is the declared default. */
export const FLAG_VALUE_STATES = ['modified', 'default'] as const;

export type FlagValueState = (typeof FLAG_VALUE_STATES)[number];

/** Filters of the flag list; an empty list filters nothing. */
export type FlagFilters = {
  types: FlagAPI['type'][];
  valueStates: FlagValueState[];
};

export const EMPTY_FLAG_FILTERS: FlagFilters = { types: [], valueStates: [] };

/** Columns the list can be sorted by. */
export type FlagSortColumn = 'key' | 'lastUpdate';

export type FlagSort = {
  sortBy: FlagSortColumn;
  sortOrder: 'asc' | 'desc';
};

/**
 * Whether the value differs from the declared default.
 *
 * @param flag - Flag to check.
 */
export const isModifiedFlag = (flag: Pick<FlagAPI, 'value' | 'defaultValue'>) =>
  flag.value !== flag.defaultValue;

/**
 * Number of filter values applied, shown on the filters button.
 *
 * @param filters - Applied filters.
 */
export const countFlagFilters = (filters: FlagFilters): number =>
  filters.types.length + filters.valueStates.length;

/**
 * Flags matching the search (key, description, value) and the filters.
 *
 * @param flags - Flags of the environment.
 * @param search - Text typed in the search field.
 * @param filters - Applied filters.
 */
export const filterFlags = (
  flags: FlagAPI[],
  search: string,
  filters: FlagFilters
): FlagAPI[] => {
  const query = search.trim().toLowerCase();

  return flags.filter((flag) => {
    const matchesSearch =
      !query ||
      [flag.key, flag.description, String(flag.value)].some((text) =>
        text?.toLowerCase().includes(query)
      );
    const matchesType =
      filters.types.length === 0 || filters.types.includes(flag.type);
    const valueState: FlagValueState = isModifiedFlag(flag)
      ? 'modified'
      : 'default';
    const matchesValueState =
      filters.valueStates.length === 0 ||
      filters.valueStates.includes(valueState);

    return matchesSearch && matchesType && matchesValueState;
  });
};

/**
 * Sorts the flags of the list without changing the input.
 *
 * @param flags - Flags to sort.
 * @param sort - Column and direction.
 */
export const sortFlags = (
  flags: FlagAPI[],
  { sortBy, sortOrder }: FlagSort
): FlagAPI[] => {
  const direction = sortOrder === 'asc' ? 1 : -1;

  return [...flags].sort((first, second) => {
    const comparison =
      sortBy === 'key'
        ? first.key.localeCompare(second.key)
        : Date.parse(String(first.updatedAt)) -
          Date.parse(String(second.updatedAt));

    return comparison * direction;
  });
};
