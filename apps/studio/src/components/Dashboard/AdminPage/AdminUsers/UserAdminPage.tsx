import type { GetOrganizationsResult } from '@intlayer/backend-contract/organization';
import type { GetUsersResult, UserAPI } from '@intlayer/backend-contract/user';
import {
  useDeleteUser,
  useGetOrganizations,
  useGetUsers,
  useUpdateUser,
  useUserAPI,
} from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Badge } from '@intlayer/design-system/badge';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { getAppAdminUserRoute } from '@intlayer/design-system/routes';
import { Select } from '@intlayer/design-system/select';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { keepPreviousData } from '@tanstack/react-query';
import type { RowSelectionState } from '@tanstack/react-table';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { Link } from '#components/Link/Link';
import { DeleteSelectionButton } from '#components/RowSelection/DeleteSelectionButton';
import { getSelectionColumn } from '#components/RowSelection/selectionColumn';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { getNextSort } from '#utils/getNextSort';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ADMIN_LIST_PARAMS } from '../AdminDataTable';
import { AdminListPage } from '../AdminListPage';

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'admin-users';

export const UsersAdminPageContent: FC = () => {
  const formatDate = useDate();
  const { params, setParams } = useSearchParamState({
    ...ADMIN_LIST_PARAMS,
    organizationId: { type: 'string', fallbackValue: 'all' },
  });

  const userAPI = useUserAPI();
  const navigate = useLocalizedNavigate();
  const { mutateAsync: deleteUserById } = useDeleteUser();
  const { mutateAsync: updateUser } = useUpdateUser();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const { data: organizationsData } = useGetOrganizations({
    fetchAll: 'true',
  });
  const organizations =
    (organizationsData as GetOrganizationsResult | undefined)?.data ?? [];

  const usersFilters = {
    ...params,
    ...(params.organizationId === 'all' && { organizationId: undefined }),
  };
  const usersQuery = useGetUsers(
    { fetchAll: 'true', ...usersFilters },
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
    <AdminListPage
      params={params}
      setParams={setParams}
      query={{ isPending, isError, refetch }}
      totalItems={usersResponse?.total_items}
      totalPages={usersResponse?.total_pages}
      fetchPage={(page, isFiltered) =>
        userAPI.getUsers({
          fetchAll: 'true',
          ...(isFiltered && usersFilters),
          ...page,
        })
      }
      searchPlaceholder={searchPlaceholder.value}
      columnLabels={{
        name: tableHeaders.name,
        id: tableHeaders.id,
        email: tableHeaders.email,
        emailVerified: tableHeaders.status,
        createdAt: tableHeaders.createdAt,
        updatedAt: tableHeaders.updatedAt,
        active: tableHeaders.active,
      }}
      requiredColumnId="name"
      actions={
        <DeleteSelectionButton
          selectedItems={selectedItems}
          confirmation={actions.deleteSelectedConfirm}
          onDelete={deleteUserById}
          onSettled={() => setRowSelection({})}
        />
      }
      filters={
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
      }
      tableId={TABLE_ID}
      table={table}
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
  );
};
