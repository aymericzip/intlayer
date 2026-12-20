/** Order of a sorted column. */
export type SortOrder = 'asc' | 'desc';

/** Sorted column of a list, with its order. */
export type SortState<TColumn extends string = string> = {
  sortBy: TColumn;
  sortOrder: SortOrder;
};

/**
 * Sort after a click on a column header: ascending first, then reversed when
 * the column is already sorted.
 *
 * @param current - Sort applied before the click.
 * @param columnId - Column clicked.
 */
export const getNextSort = <TColumn extends string>(
  current: { sortBy?: string; sortOrder?: string },
  columnId: TColumn
): SortState<TColumn> => ({
  sortBy: columnId,
  sortOrder:
    current.sortBy === columnId && current.sortOrder === 'asc' ? 'desc' : 'asc',
});
