import { cn } from '@intlayer/design-system/utils';
import { flexRender, type RowData } from '@tanstack/react-table';
import type { ReactElement } from 'react';
import type { DataTableRow } from '#utils/reactTable';
import { HideEmptyCellContext } from './EmptyCell';

type DataTableCardProps<TData extends RowData> = {
  row: DataTableRow<TData>;
  /** Header line: selection first, title, actions last. */
  selectionColumnId?: string;
  titleColumnId: string;
  actionsColumnId?: string;
  /** Column ids shown in the body, one block each. */
  bodyColumnIds?: string[];
  /** Column ids shown in the footer line. */
  footerColumnIds?: string[];
};

/**
 * Card of a table row. It reuses the cell renderers of the columns, so the
 * grid shows exactly what the list does (copy buttons, badges, actions).
 * Hidden columns and missing values (`EmptyCell`) are skipped.
 */
export const DataTableCard = <TData extends RowData>({
  row,
  selectionColumnId = 'selection',
  titleColumnId,
  actionsColumnId = 'actions',
  bodyColumnIds = [],
  footerColumnIds = [],
}: DataTableCardProps<TData>): ReactElement => {
  const cellsById = new Map(
    row.getAllCells().map((cell) => [cell.column.id, cell])
  );

  const renderCell = (columnId: string, className?: string) => {
    const cell = cellsById.get(columnId);

    if (!cell || !cell.column.getIsVisible()) return null;

    return (
      <div key={columnId} className={cn('min-w-0 empty:hidden', className)}>
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
      </div>
    );
  };

  return (
    <HideEmptyCellContext value>
      <div className="flex h-full flex-col gap-3 p-4 text-sm">
        <div className="flex items-center gap-2">
          {renderCell(selectionColumnId, 'shrink-0')}
          {renderCell(titleColumnId, 'flex-1 truncate')}
          {renderCell(actionsColumnId, 'shrink-0')}
        </div>
        {bodyColumnIds.map((columnId) => renderCell(columnId))}
        {footerColumnIds.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-200 pt-3 dark:border-neutral-700">
            {footerColumnIds.map((columnId) => renderCell(columnId))}
          </div>
        )}
      </div>
    </HideEmptyCellContext>
  );
};
