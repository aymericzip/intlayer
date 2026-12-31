import type { ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useColumnOrder } from '#hooks/useColumnOrder';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { ColumnsPopover } from './ColumnsPopover';

type TableColumnsMenuProps<ColumnId extends string> = {
  /** Identifies the table, which shares the order and visibility of its columns. */
  tableId: string;
  /** Name of each column the user can move, in the default order. */
  labels: Record<ColumnId, ReactNode>;
  /** Column that cannot be hidden. */
  requiredColumnId: NoInfer<ColumnId>;
};

/**
 * Column picker of a table. The table reads the choices back with
 * `useColumnOrder` and `useColumnVisibility`.
 */
export const TableColumnsMenu = <ColumnId extends string>({
  tableId,
  labels,
  requiredColumnId,
}: TableColumnsMenuProps<ColumnId>) => {
  const { columnsTitle } = useIntlayer('columns-popover');
  const { orderedColumnIds, onReorder } = useColumnOrder(
    tableId,
    Object.keys(labels) as ColumnId[]
  );
  const [columnVisibility, setColumnVisibility] = useColumnVisibility(tableId);

  return (
    <ColumnsPopover
      identifier={`${tableId}-columns`}
      title={columnsTitle.value}
      columns={orderedColumnIds.map((columnId) => ({
        id: columnId,
        label: labels[columnId],
        isVisible: columnVisibility[columnId] !== false,
        isRequired: columnId === requiredColumnId,
      }))}
      onVisibilityChange={(columnId, isVisible) =>
        setColumnVisibility({ ...columnVisibility, [columnId]: isVisible })
      }
      onReorder={onReorder}
    />
  );
};
