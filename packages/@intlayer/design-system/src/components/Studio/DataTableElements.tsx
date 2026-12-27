import { ScrollFade } from '@components/ScrollFade';
import { Table, type TableProps } from '@components/Table';
import { useTableAnimation } from '@hooks/useTableAnimation';
import { cn } from '@utils/cn';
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

/**
 * Table written by hand in the style of the dictionary list. Its rows and
 * columns are animated when they change.
 */
export const DataTableContainer: FC<TableProps> = ({ className, ...props }) => {
  const animatedRef = useTableAnimation();

  return (
    <ScrollFade
      ref={animatedRef}
      orientation="horizontal"
      className="relative w-full overflow-y-hidden text-sm text-text/80"
    >
      <Table
        className={cn(DATA_TABLE_CLASS_NAMES.table, className)}
        {...props}
      />
    </ScrollFade>
  );
};
