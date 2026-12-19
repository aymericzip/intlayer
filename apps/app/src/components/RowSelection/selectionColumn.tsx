import { Checkbox } from '@intlayer/design-system/input';
import type { RowData } from '@tanstack/react-table';
import { useIntlayer } from 'react-intlayer';
import type {
  DataTableColumnDef,
  DataTableInstance,
  DataTableRow,
} from '#utils/reactTable';

/** Checkbox selecting every row of the page. */
const SelectAllCheckbox = <TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>;
}) => {
  const { selectAll } = useIntlayer('row-selection');

  return (
    <Checkbox
      name="select-all-rows"
      size="sm"
      color="text"
      checked={table.getIsAllPageRowsSelected()}
      onChange={(event) =>
        table.toggleAllPageRowsSelected(event.target.checked)
      }
      aria-label={selectAll.value}
    />
  );
};

/** Checkbox selecting one row, without opening it. */
const SelectRowCheckbox = <TData extends RowData>({
  row,
}: {
  row: DataTableRow<TData>;
}) => {
  const { selectRow } = useIntlayer('row-selection');

  return (
    <Checkbox
      name={`select-row-${row.id}`}
      size="sm"
      color="text"
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onClick={(event: React.MouseEvent) => event.stopPropagation()}
      onChange={(event) => row.toggleSelected(event.target.checked)}
      aria-label={selectRow.value}
    />
  );
};

/** Column of checkboxes shared by the tables with bulk actions. */
export const getSelectionColumn = <
  TData extends RowData,
>(): DataTableColumnDef<TData> => ({
  id: 'selection',
  header: ({ table }) => <SelectAllCheckbox table={table} />,
  cell: ({ row }) => <SelectRowCheckbox row={row} />,
  enableSorting: false,
  enableHiding: false,
});
