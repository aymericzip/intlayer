import { Table, type TableProps } from '@intlayer/design-system/table';
import { cn } from '@intlayer/design-system/utils';
import type { ComponentProps, FC } from 'react';
import { DATA_TABLE_CLASS_NAMES } from './dataTableStyles';

/** Header cell in the style of the dictionary list. */
export const DataTableHeaderCell: FC<ComponentProps<'th'>> = ({
  className,
  ...props
}) => (
  <th className={cn(DATA_TABLE_CLASS_NAMES.headerCell, className)} {...props} />
);

/** Body cell in the style of the dictionary list. */
export const DataTableCell: FC<ComponentProps<'td'>> = ({
  className,
  ...props
}) => <td className={cn(DATA_TABLE_CLASS_NAMES.cell, className)} {...props} />;

/** Body row in the style of the dictionary list, for rows that open nothing. */
export const DataTableStaticRow: FC<ComponentProps<'tr'>> = ({
  className,
  ...props
}) => (
  <tr
    className={cn(DATA_TABLE_CLASS_NAMES.row, 'cursor-default', className)}
    {...props}
  />
);

/** Table written by hand in the style of the dictionary list. */
export const DataTableContainer: FC<TableProps> = ({ className, ...props }) => (
  <div className="w-full overflow-x-auto text-sm text-text/80">
    <Table className={cn(DATA_TABLE_CLASS_NAMES.table, className)} {...props} />
  </div>
);
