import type { TagAPI } from '@intlayer/backend-contract/tag';
import {
  useDeleteTag,
  useGetTags,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { SearchInput } from '@intlayer/design-system/input';
import { Modal } from '@intlayer/design-system/modal';
import type { RowSelectionState } from '@tanstack/react-table';
import { ArrowRight, Plus, Trash2, Tags } from 'lucide-react';
import { type FC, type MouseEvent, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { NoResults } from '#components/EmptyState/NoResults';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { PageError } from '#components/PageStates/PageStates';
import { getSelectionColumn } from '#components/RowSelection/selectionColumn';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { useViewMode } from '#hooks/useViewMode';
import { getNextSort } from '#utils/getNextSort';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { DataTableCard } from '../DictionaryListDashboard/DataTableCard';
import { DataListSkeleton } from '../DictionaryListDashboard/DataTableSkeleton';
import { DictionaryTable } from '../DictionaryListDashboard/DictionaryTable';
import { SortHeader } from '../DictionaryListDashboard/SortHeader';
import { DeleteTagsModal } from './DeleteTagsModal';
import { TagCreationForm } from './TagCreationForm';

export const TagList: FC = () => {
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [tagsToDelete, setTagsToDelete] = useState<string[] | null>(null);

  const { session } = useSession();
  const hasProjectWritePermission =
    session?.permissions?.includes('project:write') ?? false;

  const {
    noTagView,
    createTagButton,
    searchPlaceholder,
    tableHeaders,
    deleteSelectedButton,
  } = useIntlayer('tag-list');
  const formatDate = useDate();
  const navigate = useLocalizedNavigate();
  const [viewMode, setViewMode] = useViewMode('intlayer:view-mode:tags');

  const { params, setParam, setParams } = useSearchParamState({
    page: { type: 'number', fallbackValue: 1 },
    pageSize: { type: 'number', fallbackValue: 20 },
    search: { type: 'string', fallbackValue: '' },
    sortBy: { type: 'string', fallbackValue: 'key' },
    sortOrder: { type: 'string', fallbackValue: 'asc' },
  } as const);

  const {
    data: tagResponse,
    isError,
    isPending,
    refetch,
  } = useGetTags({
    page: params.page,
    pageSize: params.pageSize,
    search: params.search || undefined,
  });

  const { mutateAsync: deleteTag, isPending: isDeleting } = useDeleteTag();

  const tags = tagResponse?.data ?? [];
  const totalPages: number = tagResponse?.total_pages ?? 1;
  const totalItems: number = tagResponse?.total_items ?? 0;

  const selectedCount = Object.keys(rowSelection).length;

  const handleSort = (columnId: string) =>
    setParams({ ...getNextSort(params, columnId), page: 1 });

  const onConfirmDelete = async () => {
    if (!tagsToDelete) return;
    await Promise.all(tagsToDelete.map((tagId) => deleteTag(tagId)));
    setTagsToDelete(null);
    setRowSelection({});
    refetch();
  };

  const columns: DataTableColumnDef<TagAPI>[] = [
    getSelectionColumn(),
    {
      accessorKey: 'key',
      header: () => (
        <SortHeader
          sortBy={params.sortBy}
          sortOrder={params.sortOrder}
          onSort={handleSort}
          columnId="key"
          label={tableHeaders.key.value}
        />
      ),
      cell: ({ row }) => <span className="font-mono">{row.original.key}</span>,
    },
    {
      accessorKey: 'name',
      header: () => (
        <SortHeader
          sortBy={params.sortBy}
          sortOrder={params.sortOrder}
          onSort={handleSort}
          columnId="name"
          label={tableHeaders.name.value}
        />
      ),
      cell: ({ row }) =>
        row.original.name ? (
          <div className="font-medium">{row.original.name}</div>
        ) : (
          <span className="text-neutral">-</span>
        ),
    },
    {
      accessorKey: 'description',
      header: tableHeaders.description.value,
      cell: ({ row }) =>
        row.original.description ? (
          <div className="line-clamp-2 max-w-xs text-neutral">
            {row.original.description}
          </div>
        ) : (
          <span className="text-neutral">-</span>
        ),
    },
    {
      accessorKey: 'createdAt',
      header: () => (
        <SortHeader
          sortBy={params.sortBy}
          sortOrder={params.sortOrder}
          onSort={handleSort}
          columnId="createdAt"
          label={tableHeaders.createdAt.value}
        />
      ),
      cell: ({ row }) => (
        <div className="text-neutral">
          {formatDate((row.original as any).createdAt)}
        </div>
      ),
    },
    {
      id: 'actions',
      header: tableHeaders.actions.value,
      cell: ({ row }) => (
        <Button
          variant="hoverable"
          color="text"
          size="icon-sm"
          Icon={ArrowRight}
          label={tableHeaders.actions.value}
          onClick={(e: MouseEvent) => {
            e.stopPropagation();
            navigate({
              to: '/tags/$tagKey',
              params: { tagKey: row.original.key },
            });
          }}
        />
      ),
    },
  ];

  const table = useDataTable({
    data: tags,
    columns,
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => row.key,
  });

  if (isError) return <PageError onRetry={() => refetch()} />;

  return (
    <div className="flex size-full flex-1 flex-col gap-6 py-4 text-sm text-text/80">
      <div className="flex items-center justify-between gap-4 px-10">
        <div className="flex max-w-md flex-1 items-center gap-4">
          <SearchInput
            placeholder={searchPlaceholder.value}
            name="search"
            value={params.search}
            onChange={(event) =>
              setParams({ search: event.target.value, page: 1 })
            }
          />
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
        </div>
        <div className="flex items-center gap-2">
          {selectedCount > 0 && (
            <Button
              color="error"
              variant="outline"
              Icon={Trash2}
              label={deleteSelectedButton.label.value}
              disabled={!hasProjectWritePermission}
              onClick={() => {
                const ids = table
                  .getSelectedRowModel()
                  .rows.map((r) => r.original.id!);
                setTagsToDelete(ids);
              }}
            >
              {deleteSelectedButton.text} ({selectedCount})
            </Button>
          )}
          <Button
            Icon={Plus}
            color="text"
            label={createTagButton.ariaLabel.value}
            disabled={!hasProjectWritePermission}
            onClick={() => setIsCreationModalOpen(true)}
          >
            {createTagButton.text}
          </Button>
        </div>
      </div>

      <div className="flex size-full flex-1 overflow-auto">
        <DictionaryTable
          table={table}
          isPending={isPending}
          noDataFound={noTagView.title.value}
          emptyState={
            params.search ? (
              <NoResults
                title={noTagView.title}
                onReset={() => setParams({ search: '', page: 1 })}
              />
            ) : (
              <EmptyState
                Icon={Tags}
                title={noTagView.title}
                description={noTagView.description}
              />
            )
          }
          onRowClick={(row) =>
            navigate({
              to: '/tags/$tagKey',
              params: { tagKey: row.original.key },
            })
          }
          viewMode={viewMode}
          renderCard={(row) => (
            <DataTableCard
              row={row}
              titleColumnId="key"
              bodyColumnIds={['name', 'description']}
              footerColumnIds={['createdAt']}
            />
          )}
        />
      </div>

      <Modal
        isOpen={isCreationModalOpen}
        onClose={() => setIsCreationModalOpen(false)}
        padding="md"
        title={createTagButton.text.value}
        hasCloseButton
        border
        roundedSize="2xl"
        borderColor="neutral"
      >
        <TagCreationForm onTagCreated={() => setIsCreationModalOpen(false)} />
      </Modal>

      <DeleteTagsModal
        isOpen={!!tagsToDelete}
        onClose={() => setTagsToDelete(null)}
        onConfirm={onConfirmDelete}
        isDeleting={isDeleting}
        count={tagsToDelete?.length ?? 1}
      />

      <ListPagination
        page={params.page}
        pageSize={params.pageSize}
        totalItems={totalItems}
        totalPages={totalPages}
        onPageChange={(page) => setParam('page', page)}
        onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        className="px-10"
      />
    </div>
  );
};

/** Columns shown while the list loads. */
const TAG_COLUMN_IDS = [
  'selection',
  'key',
  'name',
  'description',
  'createdAt',
  'actions',
];

export const TagListDashboard: FC = () => (
  <Suspense
    fallback={
      <div className="flex w-full flex-1 py-4">
        <DataListSkeleton columnIds={TAG_COLUMN_IDS} />
      </div>
    }
  >
    <TagList />
  </Suspense>
);
