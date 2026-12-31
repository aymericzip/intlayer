import type { GetOrganizationsResult } from '@intlayer/backend-contract/organization';
import type { GetUsersResult, UserAPI } from '@intlayer/backend-contract/user';
import {
  useDeleteUser,
  useGetOrganizations,
  useGetUsers,
  useUpdateUser,
} from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Badge } from '@intlayer/design-system/badge';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { SearchInput } from '@intlayer/design-system/input';
import { getAppAdminUserRoute } from '@intlayer/design-system/routes';
import { Select } from '@intlayer/design-system/select';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { keepPreviousData } from '@tanstack/react-query';
import type { RowSelectionState } from '@tanstack/react-table';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { Link } from '#components/Link/Link';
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
const TABLE_ID = 'admin-users';

export const UsersAdminPageContent: FC = () => {
  const formatDate = useDate();
  const { params, setParam, setParams } = useSearchParamState({
    ...ADMIN_LIST_PARAMS,
    organizationId: { type: 'string', fallbackValue: 'all' },
  });

  const navigate = useLocalizedNavigate();
  const { mutateAsync: deleteUserById } = useDeleteUser();
  const { mutateAsync: updateUser } = useUpdateUser();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const { data: organizationsData } = useGetOrganizations({
    fetchAll: 'true',
  });
  const organizations =
    (organizationsData as GetOrganizationsResult | undefined)?.data ?? [];

  const usersQuery = useGetUsers(
    {
      fetchAll: 'true',
      ...params,
      ...(params.organizationId === 'all' && { organizationId: undefined }),
    },
    { placeholderData: keepPreviousData }
  );

  const { data: usersData, isError, isPending, refetch } = usersQuery;

  const {
    tableHeaders,
    statusLabels,
    actions,
    noUsersMessage,
    searchPlaceholder,
    filterPlaceholder,
    allStatuses,
    noData,
  } = useIntlayer('user-admin-page');

  const usersResponse = usersData as GetUsersResult | undefined;
  const users = usersResponse?.data ?? [];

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

  const columns: DataTableColumnDef<UserAPI>[] = [
    getSelectionColumn(),
    {
      accessorKey: 'name',
      enableSorting: true,
      header: () => renderSortHeader('name', tableHeaders.name.value),
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <div className="flex items-center">
            <Avatar
              isLoggedIn={true}
              isLoading={false}
              className="shrink-0"
              src={user.image ?? undefined}
              fullname={user.name}
              size="sm"
            />
            <div className="ms-3">
              {user.name ? (
                <CopyToClipboard text={user.name} size={10}>
                  {user.name}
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
        const user = row.original as UserAPI;
        return (
          <div className="flex items-center">
            <div className="ms-3">
              <CopyToClipboard text={user.id} size={10}>
                <span className="font-mono text-sm">
                  ...{user.id.slice(-5)}
                </span>
              </CopyToClipboard>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      enableSorting: true,
      header: () => renderSortHeader('email', tableHeaders.email.value),
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <div className="text-sm text-neutral-900 dark:text-neutral-100">
            <CopyToClipboard text={user.email} size={10}>
              {user.email}
            </CopyToClipboard>
          </div>
        );
      },
    },
    {
      accessorKey: 'emailVerified',
      enableSorting: true,
      header: () =>
        renderSortHeader('emailVerified', tableHeaders.status.value),
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <Badge
            variant="outline"
            className="opacity-70"
            color={user.emailVerified ? 'success' : 'error'}
          >
            {user.emailVerified ? statusLabels.verified : statusLabels.pending}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      enableSorting: true,
      header: () => renderSortHeader('createdAt', tableHeaders.createdAt.value),
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {user.createdAt ? formatDate(user.createdAt) : noData}
          </div>
        );
      },
    },
    {
      accessorKey: 'updatedAt',
      enableSorting: true,
      header: () => renderSortHeader('updatedAt', tableHeaders.updatedAt.value),
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {user.updatedAt ? formatDate(user.updatedAt) : noData}
          </div>
        );
      },
    },
    {
      id: 'active',
      enableSorting: false,
      header: () => tableHeaders.active,
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <SwitchSelector
            color="text"
            size="sm"
            value={!!user.emailVerified}
            onChange={(checked: boolean) =>
              updateUser({ id: user.id, emailVerified: checked })
            }
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          />
        );
      },
    },
    {
      id: 'actions',
      enableSorting: false,
      header: () => tableHeaders.actions,
      cell: ({ row }) => {
        const user = row.original as UserAPI;
        return (
          <div className="flex space-x-2">
            <Link
              to={getAppAdminUserRoute(user.id)}
              label={actions.edit.value}
              color="text"
            >
              {actions.edit}
            </Link>
          </div>
        );
      },
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: users,
    columns,
    state: { rowSelection, columnVisibility },
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => String(row.id),
  });

  const selectedItems = users
    .filter(({ id }) => rowSelection[id])
    .map(({ id, name, email }) => ({ id, name: name || email }));

  const handleOrganizationFilter = (value: string) => {
    setParams({ organizationId: value, page: 1 });
  };

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 md:px-10">
      <div className="flex size-full flex-1 flex-col gap-4">
        <div className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row">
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
                  email: tableHeaders.email,
                  emailVerified: tableHeaders.status,
                  createdAt: tableHeaders.createdAt,
                  updatedAt: tableHeaders.updatedAt,
                  active: tableHeaders.active,
                }}
                requiredColumnId="name"
              />
            </div>

            <div className="flex gap-2">
              <Select
                value={(params.organizationId as string) ?? 'all'}
                onValueChange={handleOrganizationFilter}
              >
                <Select.Trigger className="w-50">
                  <Select.Value placeholder={filterPlaceholder} />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value="all">{allStatuses}</Select.Item>
                  {organizations.map((org: any) => (
                    <Select.Item key={org.id} value={org.id}>
                      {org.name}
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex justify-end empty:hidden">
          <DeleteSelectionButton
            selectedItems={selectedItems}
            confirmation={actions.deleteSelectedConfirm}
            onDelete={deleteUserById}
            onSettled={() => setRowSelection({})}
          />
        </div>

        <AdminDataTable
          tableId={TABLE_ID}
          table={table}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          glyph="users"
          emptyTitle={noUsersMessage}
          onReset={
            params.search || params.organizationId !== 'all'
              ? () => setParams({ search: '', organizationId: 'all', page: 1 })
              : undefined
          }
          onRowClick={(row) =>
            navigate({
              to: '/admin/users/$id',
              params: { id: row.original.id },
            })
          }
        />

        <AdminListPagination
          page={params.page}
          pageSize={params.pageSize}
          totalItems={usersResponse?.total_items ?? 0}
          totalPages={usersResponse?.total_pages ?? 1}
          onPageChange={(page) => setParam('page', page)}
          onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        />
      </div>
    </div>
  );
};
