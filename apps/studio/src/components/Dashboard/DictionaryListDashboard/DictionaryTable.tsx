import {
  getSortableColumnProps,
  useColumnSort,
  useTableAnimation,
} from '@intlayer/design-system/hooks';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  DATA_TABLE_CLASS_NAMES,
  PINNED_ACTIONS_CLASS_NAMES,
  SORTABLE_HEADER_CLASS_NAME,
} from '@intlayer/design-system/studio';
import { Table } from '@intlayer/design-system/table';
import { cn } from '@intlayer/design-system/utils';
import { flexRender, type RowData } from '@tanstack/react-table';
import { memo, type ReactNode, useEffect } from 'react';
import { NoResults } from '#components/EmptyState/NoResults';
import { ResponsiveCardGrid } from '#components/ViewMode/ResponsiveCardGrid';
import {
  isActionsColumn,
  isPinnedColumn,
  useColumnOrder,
} from '#hooks/useColumnOrder';
import type { ViewMode } from '#hooks/useViewMode';
import type { DataTableInstance, DataTableRow } from '#utils/reactTable';
import { useDashboardScroll } from '../DashboardScrollContext';
import {
  DataTableSkeletonCards,
  DataTableSkeletonRows,
} from './DataTableSkeleton';

type DataTableProps<TData extends RowData> = {
  /** Identifies the table, to keep the order the user gave to its columns. */
  tableId: string;
  table: DataTableInstance<TData>;
  /** Shows placeholder rows under the real header. */
  isPending: boolean;
  noDataFound?: string;
  /** Replaces the `noDataFound` text when the list is empty. */
  emptyState?: ReactNode;
  /**
   * Opens a row. Without it, rows are neither clickable nor focusable: their
   * own controls (switches, selects) keep the keyboard.
   */
  onRowClick?: (row: DataTableRow<TData>) => void;
  /** `grid` renders `renderCard` for each row instead of the table. */
  viewMode?: ViewMode;
  /** Card of a row, shown in grid mode. Click and keyboard open the row. */
  renderCard?: (row: DataTableRow<TData>) => ReactNode;
  /** Classes of the card grid, merged over the default columns. */
  gridClassName?: string;
  /** Classes of the table, merged over the default spacing. */
  className?: string;
  /** Classes of the frame around the table, merged over its side margins. */
  frameClassName?: string;
};

const DataTableComponent = <TData extends RowData>({
  tableId,
  table,
  isPending,
  noDataFound,
  emptyState,
  onRowClick,
  viewMode = 'list',
  renderCard,
  gridClassName,
  className,
  frameClassName,
}: DataTableProps<TData>) => {
  const notifyScroll = useDashboardScroll();
  const animatedRef = useTableAnimation();
  const { orderedColumnIds, onReorder } = useColumnOrder(
    tableId,
    table.getAllLeafColumns().map((column) => column.id)
  );

  useColumnSort(animatedRef, { onReorder });

  /** Sorts headers, cells or columns in the order chosen by the user. */
  const sortByColumn = <Item,>(
    items: Item[],
    getColumnId: (item: Item) => string
  ): Item[] =>
    [...items].sort(
      (firstItem, secondItem) =>
        orderedColumnIds.indexOf(getColumnId(firstItem)) -
        orderedColumnIds.indexOf(getColumnId(secondItem))
    );

  useEffect(() => {
    notifyScroll(0);
  }, [notifyScroll]);

  return (
    <ScrollFade
      className="flex min-h-0 w-full max-w-screen flex-1 flex-col"
      onScroll={(e) => notifyScroll(e.currentTarget.scrollTop)}
      aria-busy={isPending || undefined}
    >
      {isPending && viewMode === 'grid' && renderCard ? (
        <DataTableSkeletonCards className={gridClassName} />
      ) : !isPending && table.getRowModel().rows.length === 0 ? (
        (emptyState ?? <NoResults title={noDataFound} />)
      ) : viewMode === 'grid' && renderCard ? (
        <ResponsiveCardGrid className={cn('px-4 pb-2 md:px-10', gridClassName)}>
          {table.getRowModel().rows.map((row) => (
            <div
              key={row.id}
              className={cn(
                'rounded-2xl border border-neutral-200 bg-card/20 transition-colors dark:border-neutral-700',
                onRowClick &&
                  'cursor-pointer hover:bg-card/50 focus-visible:ring-1 focus-visible:ring-text focus-visible:outline-none'
              )}
              {...(onRowClick && {
                role: 'button',
                tabIndex: 0,
                onClick: () => onRowClick(row),
                onKeyDown: (event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onRowClick(row);
                  }
                },
              })}
            >
              {renderCard(row)}
            </div>
          ))}
        </ResponsiveCardGrid>
      ) : (
        // Shrinks to the space left, so that the table scrolls in its frame,
        // under its header
        <div
          className={cn(
            DATA_TABLE_CLASS_NAMES.frame,
            'mx-4 flex min-h-0 flex-col md:mx-10',
            frameClassName
          )}
        >
          <ScrollFade
            ref={animatedRef}
            orientation="both"
            className="relative min-h-0"
            onScroll={(e) => notifyScroll(e.currentTarget.scrollTop)}
          >
            <Table
              className={cn(
                DATA_TABLE_CLASS_NAMES.table,
                DATA_TABLE_CLASS_NAMES.framedTable,
                className
              )}
            >
              <thead
                data-scroll-fade-inset="top"
                className="sticky top-0 z-10 bg-background"
              >
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    className={DATA_TABLE_CLASS_NAMES.headerRow}
                  >
                    {sortByColumn(
                      headerGroup.headers,
                      (header) => header.column.id
                    ).map((header) => (
                      <th
                        key={header.id}
                        {...(!isPinnedColumn(header.column.id) && {
                          ...getSortableColumnProps(header.column.id),
                          // A sort button already takes the focus
                          tabIndex:
                            typeof header.column.columnDef.header === 'string'
                              ? 0
                              : undefined,
                        })}
                        data-scroll-fade-inset={
                          isActionsColumn(header.column.id) ? 'end' : undefined
                        }
                        className={cn(
                          DATA_TABLE_CLASS_NAMES.headerCell,
                          isPinnedColumn(header.column.id)
                            ? 'w-px text-center'
                            : SORTABLE_HEADER_CLASS_NAME,
                          isActionsColumn(header.column.id) &&
                            PINNED_ACTIONS_CLASS_NAMES.headerCell
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {isPending && (
                  <DataTableSkeletonRows
                    columnIds={sortByColumn(
                      table.getVisibleLeafColumns(),
                      (column) => column.id
                    ).map((column) => column.id)}
                  />
                )}
                {(isPending ? [] : table.getRowModel().rows).map((row) => {
                  const visibleCells = sortByColumn(
                    row.getVisibleCells(),
                    (cell) => cell.column.id
                  );
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        DATA_TABLE_CLASS_NAMES.row,
                        !onRowClick && 'cursor-default'
                      )}
                      {...(onRowClick && {
                        onClick: () => onRowClick(row),
                        onKeyDown: (e) => {
                          // The controls of the row keep their own keys
                          if (e.target !== e.currentTarget) return;

                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onRowClick(row);
                          }

                          if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            const nextRow = e.currentTarget
                              .nextElementSibling as HTMLElement | null;
                            nextRow?.focus();
                          }

                          if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            const prevRow = e.currentTarget
                              .previousElementSibling as HTMLElement | null;
                            prevRow?.focus();
                          }
                        },
                        tabIndex: 0,
                      })}
                    >
                      {visibleCells.map((cell) => (
                        <td
                          key={cell.id}
                          className={cn(
                            DATA_TABLE_CLASS_NAMES.cell,
                            isActionsColumn(cell.column.id) &&
                              PINNED_ACTIONS_CLASS_NAMES.cell
                          )}
                        >
                          <div
                            className={cn(
                              'flex items-center',
                              isPinnedColumn(cell.column.id)
                                ? 'justify-center'
                                : 'justify-start'
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </ScrollFade>
        </div>
      )}
    </ScrollFade>
  );
};

export const DictionaryTable = memo(
  DataTableComponent
) as typeof DataTableComponent;
