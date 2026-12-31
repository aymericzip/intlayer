import {
  applyColumnOrder,
  reorderColumns,
  usePersistedStore,
} from '@intlayer/design-system/hooks';

/** Columns of controls, kept at the edges of the table. */
const PINNED_COLUMN_IDS = ['selection', 'actions'];

export const isPinnedColumn = (columnId: string): boolean =>
  PINNED_COLUMN_IDS.includes(columnId);

/** Column of the row actions, which stays in view at the end of the table. */
export const isActionsColumn = (columnId: string): boolean =>
  columnId === 'actions';

/**
 * Order the user gave to the columns of a table, shared by the table and its
 * column picker, and kept in the browser.
 *
 * @param tableId - Identifies the table.
 * @param columnIds - Every column that can move, in the default order.
 */
export const useColumnOrder = <ColumnId extends string>(
  tableId: string,
  columnIds: readonly ColumnId[]
) => {
  const [savedOrder, setSavedOrder] = usePersistedStore<string[]>(
    `intlayer:table-columns:${tableId}`,
    []
  );
  const orderedColumnIds = applyColumnOrder(
    columnIds,
    // The storage can hold anything
    Array.isArray(savedOrder) ? savedOrder : [],
    PINNED_COLUMN_IDS
  );

  /** Moves the given columns; the others (hidden, pinned) keep their place. */
  const onReorder = (nextColumnIds: readonly string[]) =>
    setSavedOrder(
      reorderColumns(orderedColumnIds, nextColumnIds).filter(
        (columnId) => !isPinnedColumn(columnId)
      )
    );

  return { orderedColumnIds, onReorder };
};
