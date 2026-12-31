import type {
  GetProjectsResult,
  ProjectAPI,
} from '@intlayer/backend-contract/project';
import {
  useDeleteProjectById,
  useGetProjects,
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
const TABLE_ID = 'admin-projects';

export const ProjectsAdminPageContent: FC = () => {
  const formatDate = useDate();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const { mutateAsync: deleteProjectById } = useDeleteProjectById();

  const { params, setParam, setParams } =
    useSearchParamState(ADMIN_LIST_PARAMS);

  const navigate = useLocalizedNavigate();

  const projectsQuery = useGetProjects(
    {
      fetchAll: 'true',
      ...params,
    },
    {
      placeholderData: keepPreviousData,
      enabled: true, // Because need organization by default to fetch projects, no need organization for admin users
    }
  );

  const { data, isError, isPending, refetch } = projectsQuery;
  const {
    tableHeaders,
    noData,
    searchPlaceholder,
    noProjects,
    deleteSelectedConfirm,
  } = useIntlayer('project-admin-page');

  const projectsResponse = data as GetProjectsResult | undefined;
  const projects = projectsResponse?.data ?? [];

  const selectedItems = projects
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

  const columns: DataTableColumnDef<ProjectAPI>[] = [
    getSelectionColumn(),
    {
      accessorKey: 'name',
      enableSorting: true,
      header: () => renderSortHeader('name', tableHeaders.name.value),
      cell: ({ row }) => {
        const project = row.original as ProjectAPI;
        return (
          <div className="flex items-center">
            <div className="ms-3">
              {project.name ? (
                <CopyToClipboard text={project.name} size={10}>
                  {project.name}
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
        const project = row.original as ProjectAPI;
        return (
          <div className="ms-3 font-mono text-sm">
            ...{project.id.slice(-5)}
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      enableSorting: true,
      header: () => renderSortHeader('createdAt', tableHeaders.createdAt.value),
      cell: ({ row }) => {
        const project = row.original as ProjectAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {project.createdAt ? formatDate(project.createdAt) : noData}
          </div>
        );
      },
    },
    {
      accessorKey: 'updatedAt',
      enableSorting: true,
      header: () => renderSortHeader('updatedAt', tableHeaders.updatedAt.value),
      cell: ({ row }) => {
        const project = row.original as ProjectAPI;
        return (
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            {project.updatedAt ? formatDate(project.updatedAt) : noData}
          </div>
        );
      },
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: projects,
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
              type="search"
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
            onDelete={deleteProjectById}
            onSettled={() => setRowSelection({})}
          />
        </div>

        <AdminDataTable
          tableId={TABLE_ID}
          table={table}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          glyph="folder"
          emptyTitle={noProjects}
          onReset={
            params.search ? () => setParams({ search: '', page: 1 }) : undefined
          }
          onRowClick={(row) =>
            navigate({
              to: '/admin/projects/$id',
              params: { id: row.original.id },
            })
          }
        />

        <AdminListPagination
          page={params.page}
          pageSize={params.pageSize}
          totalItems={projectsResponse?.total_items ?? 0}
          totalPages={projectsResponse?.total_pages ?? 1}
          onPageChange={(page) => setParam('page', page)}
          onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        />
      </div>
    </div>
  );
};

export default ProjectsAdminPageContent;
