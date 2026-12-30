import type { SquareGlyphName } from '@intlayer/design-system/square-glyph';
import { EmptyState } from '@intlayer/design-system/studio';
import type { RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { NoResults } from '#components/EmptyState/NoResults';
import { PageError } from '#components/PageStates/PageStates';
import type { DataTableInstance, DataTableRow } from '#utils/reactTable';
import { DictionaryTable } from '../DictionaryListDashboard/DictionaryTable';

/** URL state shared by the admin lists. */
export const ADMIN_LIST_PARAMS = {
  page: { type: 'number', fallbackValue: 1 },
  pageSize: { type: 'number', fallbackValue: 10 },
  search: { type: 'string', fallbackValue: '' },
  sortBy: { type: 'string', fallbackValue: '' },
  sortOrder: { type: 'string', fallbackValue: 'asc' },
} as const;

type AdminDataTableProps<TData extends RowData> = {
  /** Identifies the table, to keep the order of its columns. */
  tableId: string;
  table: DataTableInstance<TData>;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Icon of the empty state. */
  glyph: SquareGlyphName;
  emptyTitle: ReactNode;
  /** Clears the search and the filters. Left out when none is applied. */
  onReset?: () => void;
  onRowClick: (row: DataTableRow<TData>) => void;
};

/** Table of an admin list, with its loading, error and empty states. */
export const AdminDataTable = <TData extends RowData>({
  tableId,
  table,
  isPending,
  isError,
  onRetry,
  glyph,
  emptyTitle,
  onReset,
  onRowClick,
}: AdminDataTableProps<TData>) => {
  if (isError) return <PageError onRetry={onRetry} />;

  return (
    <DictionaryTable
      tableId={tableId}
      table={table}
      isPending={isPending}
      onRowClick={onRowClick}
      frameClassName="mx-0 md:mx-0"
      emptyState={
        onReset ? (
          <NoResults title={emptyTitle} onReset={onReset} />
        ) : (
          <EmptyState glyph={glyph} title={emptyTitle} />
        )
      }
    />
  );
};
