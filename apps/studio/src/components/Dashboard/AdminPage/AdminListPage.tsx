import type { RowData } from '@tanstack/react-table';
import type { ComponentProps, ReactNode } from 'react';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { fetchAllPages } from '#components/DataTransfer/exportItems';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { AdminDataTable } from './AdminDataTable';
import { AdminListPagination } from './AdminListPagination';

type AdminListParams = { search: string; page: number; pageSize: number };

type AdminListPageProps<TData extends RowData, ColumnId extends string> = Omit<
  ComponentProps<typeof AdminDataTable<TData>>,
  'isPending' | 'isError' | 'onRetry'
> & {
  params: AdminListParams;
  setParams: (updates: Partial<AdminListParams>) => void;
  /** State of the request that loads the rows. */
  query: { isPending: boolean; isError: boolean; refetch: () => unknown };
  totalItems?: number | null;
  totalPages?: number | null;
  searchPlaceholder: string;
  /** Name of each column the user can move or hide. */
  columnLabels: Record<ColumnId, ReactNode>;
  /** Column that cannot be hidden. */
  requiredColumnId: NoInfer<ColumnId>;
  /** Filters, next to the search. */
  filters?: ReactNode;
  /**
   * Reads one page for the export, with the search and the filters of the page
   * or without them.
   */
  fetchPage: (
    page: { page: number; pageSize: number },
    isFiltered: boolean
  ) => Promise<{ data: TData[] | null; total_pages: number | null }>;
  /** Bulk deletion and creation, at the end of the toolbar. */
  actions?: ReactNode;
  /** Content between the toolbar and the table. */
  children?: ReactNode;
};

/** Admin list: its toolbar, its table and its pagination. */
export const AdminListPage = <TData extends RowData, ColumnId extends string>({
  params,
  setParams,
  query,
  totalItems,
  totalPages,
  searchPlaceholder,
  columnLabels,
  requiredColumnId,
  filters,
  fetchPage,
  actions,
  children,
  ...tableProps
}: AdminListPageProps<TData, ColumnId>) => (
  <div className="flex size-full flex-1 flex-col gap-6 px-4 py-4 md:px-10">
    <ListToolbar
      hasSideMargins={false}
      search={{
        name: 'search',
        placeholder: searchPlaceholder,
        value: params.search,
        onChange: (event) => setParams({ search: event.target.value, page: 1 }),
      }}
      tools={
        <>
          {filters}
          <TableColumnsMenu
            tableId={tableProps.tableId}
            labels={columnLabels}
            requiredColumnId={requiredColumnId}
          />
        </>
      }
      actions={
        <>
          <ExportButton<TData>
            fileName={tableProps.tableId}
            hasFilters={Boolean(tableProps.onReset)}
            selectedItems={tableProps.table
              .getSelectedRowModel()
              .rows.map(({ original }) => original)}
            getItems={({ isFiltered, ...request }) =>
              fetchAllPages(
                (page, pageSize) => fetchPage({ page, pageSize }, isFiltered),
                request
              )
            }
          />
          {actions}
        </>
      }
    />

    {children}

    <AdminDataTable
      {...tableProps}
      isPending={query.isPending}
      isError={query.isError}
      onRetry={() => query.refetch()}
    />

    <AdminListPagination
      page={params.page}
      pageSize={params.pageSize}
      totalItems={totalItems ?? 0}
      totalPages={totalPages ?? 1}
      onPageChange={(page) => setParams({ page })}
      onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
    />
  </div>
);
