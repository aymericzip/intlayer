/**
 * Copy of `columnIds` where the columns listed in `nextOrder` follow that
 * order, in the places they had together. The others (hidden, pinned) stay.
 *
 * @example
 * reorderColumns(['selection', 'a', 'b', 'actions'], ['b', 'a']);
 * // ['selection', 'b', 'a', 'actions']
 */
export const reorderColumns = <ColumnId extends string>(
  columnIds: readonly ColumnId[],
  nextOrder: readonly string[]
): ColumnId[] => {
  const knownIds = new Set<string>(columnIds);
  const movedIds = [...new Set(nextOrder)].filter(
    (columnId): columnId is ColumnId => knownIds.has(columnId)
  );
  const movedIdSet = new Set(movedIds);
  let movedIndex = 0;

  return columnIds.map((columnId) =>
    movedIdSet.has(columnId) ? (movedIds[movedIndex++] ?? columnId) : columnId
  );
};

/**
 * Applies a saved order to the current columns: the pinned ones keep their
 * place, those added since are last, those removed since are ignored.
 */
export const applyColumnOrder = <ColumnId extends string>(
  columnIds: readonly ColumnId[],
  savedOrder: readonly string[],
  pinnedIds: readonly string[] = []
): ColumnId[] => {
  const movableIds: readonly string[] = columnIds.filter(
    (columnId) => !pinnedIds.includes(columnId)
  );

  return reorderColumns(columnIds, [
    ...savedOrder.filter((columnId) => movableIds.includes(columnId)),
    ...movableIds,
  ]);
};

/**
 * Index a dragged column lands on: it passes a neighbour once its leading
 * edge crosses the middle of it.
 *
 * @param sizes - Widths of the columns, in order.
 * @param sourceIndex - Index of the dragged column.
 * @param offset - Distance dragged, positive towards the inline end.
 */
export const getColumnDropIndex = (
  sizes: readonly number[],
  sourceIndex: number,
  offset: number
): number => {
  const step = offset < 0 ? -1 : 1;
  let remainingDistance = Math.abs(offset);
  let dropIndex = sourceIndex;

  for (
    let index = sourceIndex + step;
    index >= 0 && index < sizes.length;
    index += step
  ) {
    const size = sizes[index] ?? 0;
    if (remainingDistance <= size / 2) break;

    remainingDistance -= size;
    dropIndex = index;
  }

  return dropIndex;
};

/**
 * Distance each column slides, towards the inline end, when the dragged one
 * goes from `sourceIndex` to `dropIndex`.
 */
export const getColumnShifts = (
  sizes: readonly number[],
  sourceIndex: number,
  dropIndex: number
): number[] => {
  const direction = Math.sign(dropIndex - sourceIndex);
  const sourceSize = sizes[sourceIndex] ?? 0;
  const firstIndex = Math.min(sourceIndex, dropIndex);
  const lastIndex = Math.max(sourceIndex, dropIndex);
  const isCrossed = (index: number): boolean =>
    index !== sourceIndex && index >= firstIndex && index <= lastIndex;
  const crossedSize = sizes.reduce(
    (total, size, index) => (isCrossed(index) ? total + size : total),
    0
  );

  return sizes.map((_, index) => {
    if (index === sourceIndex) return direction * crossedSize;
    return isCrossed(index) ? -direction * sourceSize : 0;
  });
};
