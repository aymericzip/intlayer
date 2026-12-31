import type {
  GetOrganizationsResult,
  OrganizationAPI,
} from '@intlayer/backend-contract/organization';
import {
  useDeleteOrganizationById,
  useGetOrganizations,
} from '@intlayer/design-system/api';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { SearchInput } from '@intlayer/design-system/input';
import { keepPreviousData } from '@tanstack/react-query';
import type { RowSelectionState } from '@tanstack/react-table';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { DeleteSelectionButton } from '#components/RowSelection/DeleteSelectionButton';
import { getSelectionColumn } from '#components/RowSelection/selectionColumn';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { getNextSort } from '#utils/getNextSort';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ADMIN_LIST_PARAMS, AdminDataTable } from '../AdminDataTable';
import { AdminListPagination } from '../AdminListPagination';

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'admin-organizations';

export const OrganizationsAdminPageContent: FC = () => {
  const formatDate = useDate();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const { mutateAsync: deleteOrgById } = useDeleteOrganizationById();

  const { params, setParam, setParams } =
    useSearchParamState(ADMIN_LIST_PARAMS);

  const navigate = useLocalizedNavigate();

  const organizationsQuery = useGetOrganizations(
    {
      fetchAll: 'true',
      ...params,
    },
    { placeholderData: keepPreviousData }
  );

  const { data, isError, isPending, refetch } = organizationsQuery;
  const {
    tableHeaders,
    noData,
    searchPlaceholder,
    noOrganizations,
    deleteSelectedConfirm,
  } = useIntlayer('organization-admin-page');

  const organizationsResponse = data as GetOrganizationsResult | undefined;
  const organizations = organizationsResponse?.data ?? [];

  const selectedItems = organizations
    .filter(({ id }) => rowSelection[id])
    .map(({ id, name }) => ({ id, name }));

  const renderSortHeader = (columnId: string, label: string) => (
    <SortHeader
      columnId={columnId}
      label={label}
      sortBy={params.sortBy}
      sortOrder={params.sortOrder}
      onSort={(sortedColumnId) =>
        setParams({ ...getNextSort(params, sortedColumnId), page: 1 })
      }
    />
  );

  const columns: DataTableColumnDef<OrganizationAPI>[] = [
    getSelectionColumn(),
    {
      accessorKey: 'name',
      enableSorting: true,
      header: () => renderSortHeader('name', tableHeaders.name.value),
      cell: ({ row }) => {
        const organization = row.original as OrganizationAPI;
        return (
          <div className="flex items-center">
            <div className="ms-3">
              {organization.name ? (
                <CopyToClipboard text={organization.name} size={10}>
                  {organization.name}
                </CopyToClipboard>
              ) : (
                '-'
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'id',
      enableSorting: true,
      header: () => renderSortHeader('id', tableHeaders.id.value),
      cell: ({ row }) => {
        const organization = row.original as OrganizationAPI;
        return (
          <div className="ms-3 font-mono text-sm">
            ...
            {organization.id.slice(-5)}
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      enableSorting: true,
      header: () => renderSortHeader('createdAt', tableHeaders.createdAt.value),
      cell: ({ row }) => {
        const organization = row.original as OrganizationAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {organization.createdAt
              ? formatDate(organization.createdAt)
              : noData.value}
          </div>
        );
      },
    },
    {
      accessorKey: 'updatedAt',
      enableSorting: true,
      header: () => renderSortHeader('updatedAt', tableHeaders.updatedAt.value),
      cell: ({ row }) => {
        const organization = row.original as OrganizationAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {organization.updatedAt
              ? formatDate(organization.updatedAt)
              : noData}
          </div>
        );
      },
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: organizations,
    columns,
    state: { rowSelection, columnVisibility },
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => String(row.id),
  });

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 md:px-10">
      <div className="flex size-full flex-1 flex-col gap-4">
        <div className="space-y-4">
          <div className="flex w-full items-center gap-2">
            <SearchInput
              placeholder={searchPlaceholder.value}
              value={params.search}
              onChange={(event) =>
                setParams({ search: event.target.value, page: 1 })
              }
              className="max-w-md"
            />
            <TableColumnsMenu
              tableId={TABLE_ID}
              labels={{
                name: tableHeaders.name,
                id: tableHeaders.id,
                createdAt: tableHeaders.createdAt,
                updatedAt: tableHeaders.updatedAt,
              }}
              requiredColumnId="name"
            />
          </div>
        </div>

        <div className="flex justify-end empty:hidden">
          <DeleteSelectionButton
            selectedItems={selectedItems}
            confirmation={deleteSelectedConfirm}
            onDelete={deleteOrgById}
            onSettled={() => setRowSelection({})}
          />
        </div>

        <AdminDataTable
          tableId={TABLE_ID}
          table={table}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          glyph="building"
          emptyTitle={noOrganizations}
          onReset={
            params.search ? () => setParams({ search: '', page: 1 }) : undefined
          }
          onRowClick={(row) =>
            navigate({
              to: '/admin/organizations/$id',
              params: { id: row.original.id },
            })
          }
        />

        <AdminListPagination
          page={params.page}
          pageSize={params.pageSize}
          totalItems={organizationsResponse?.total_items ?? 0}
          totalPages={organizationsResponse?.total_pages ?? 1}
          onPageChange={(page) => setParam('page', page)}
          onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        />
      </div>
    </div>
  );
};

export default OrganizationsAdminPageContent;
