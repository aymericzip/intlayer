import type { ListedTagAPI } from '@intlayer/backend-contract/tag';
import {
  useDeleteTag,
  useGetTags,
  useSession,
  useTagAPI,
} from '@intlayer/design-system/api';
import { Button, MagneticButton } from '@intlayer/design-system/button';
import { ArrowRight, Plus, Trash2 } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { EmptyState } from '@intlayer/design-system/studio';
import { keepPreviousData } from '@tanstack/react-query';
import type { RowSelectionState } from '@tanstack/react-table';
import { type FC, type MouseEvent, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { EmptyCell } from '#components/Dashboard/DictionaryListDashboard/EmptyCell';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import {
  type ExportRequest,
  fetchAllPages,
} from '#components/DataTransfer/exportItems';
import { ImportButton } from '#components/DataTransfer/ImportButton';
import { NoResults } from '#components/EmptyState/NoResults';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { PageError } from '#components/PageStates/PageStates';
import { getSelectionColumn } from '#components/RowSelection/selectionColumn';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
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
import { importTags, parseTag, toPortableTag } from './tagTransfer';

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'tags';

export const TagList: FC = () => {
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [tagsToDelete, setTagsToDelete] = useState<string[] | null>(null);

  const { session } = useSession();
  const canWriteTags = session?.permissions?.includes('tag:write') ?? false;
  const canDeleteTags = session?.permissions?.includes('tag:admin') ?? false;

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
  } = useGetTags(
    {
      page: params.page,
      pageSize: params.pageSize,
      search: params.search || undefined,
      includeDictionaryTags: 'true',
    },
    { placeholderData: keepPreviousData }
  );

  const { mutateAsync: deleteTag, isPending: isDeleting } = useDeleteTag();

  const tagAPI = useTagAPI();

  /** Reads the tags of every page. */
  const fetchTags = (
    search: string | undefined,
    request: Omit<ExportRequest, 'isFiltered'>
  ) =>
    fetchAllPages(
      (page, pageSize) =>
        tagAPI.getTags({
          page,
          pageSize,
          search,
          includeDictionaryTags: 'true',
        }),
      request
    );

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

  const columns: DataTableColumnDef<ListedTagAPI>[] = [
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
          <EmptyCell />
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
          <EmptyCell />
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
      cell: ({ row }) =>
        row.original.createdAt ? (
          <div className="text-neutral">
            {formatDate(row.original.createdAt)}
          </div>
        ) : (
          <EmptyCell />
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

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: tags,
    columns,
    state: { rowSelection, columnVisibility },
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => row.key,
    // A tag only written in dictionaries has nothing to delete
    enableRowSelection: (row) => Boolean(row.original.id),
  });

  if (isError) return <PageError onRetry={() => refetch()} />;

  return (
    <div className="flex size-full flex-1 flex-col gap-6 py-4 text-sm text-text/80">
      <ListToolbar
        search={{
          placeholder: searchPlaceholder.value,
          name: 'search',
          value: params.search,
          onChange: (event) =>
            setParams({ search: event.target.value, page: 1 }),
        }}
        tools={
          <>
            <TableColumnsMenu
              tableId={TABLE_ID}
              labels={{
                key: tableHeaders.key,
                name: tableHeaders.name,
                description: tableHeaders.description,
                createdAt: tableHeaders.createdAt,
              }}
              requiredColumnId="key"
            />
          </>
        }
        actions={
          <>
            {selectedCount > 0 && (
              <Button
                color="error"
                variant="outline"
                Icon={Trash2}
                label={deleteSelectedButton.label.value}
                disabled={!canDeleteTags}
                onClick={() => {
                  const ids = table
                    .getSelectedRowModel()
                    .rows.flatMap(({ original }) => original.id ?? []);
                  setTagsToDelete(ids);
                }}
              >
                {deleteSelectedButton.text} ({selectedCount})
              </Button>
            )}
            <ExportButton
              fileName="tags"
              hasFilters={Boolean(params.search)}
              selectedItems={table
                .getSelectedRowModel()
                .rows.map(({ original }) => original)}
              formatItem={toPortableTag}
              getItems={({ isFiltered, ...request }) =>
                fetchTags(isFiltered ? params.search : undefined, request)
              }
            />
            <ImportButton
              parseItem={parseTag}
              importItems={async (importedTags) =>
                importTags(
                  importedTags,
                  await fetchTags(undefined, {
                    signal: new AbortController().signal,
                  }),
                  tagAPI
                )
              }
              invalidateQueries={[['tags']]}
              disabled={!canWriteTags}
            />
            <ViewModeToggle value={viewMode} onChange={setViewMode} />
            <Button
              Icon={Plus}
              isExpanding
              color="text"
              label={createTagButton.ariaLabel.value}
              disabled={!canWriteTags}
              onClick={() => setIsCreationModalOpen(true)}
            >
              {createTagButton.text}
            </Button>
          </>
        }
      />

      <div className="flex min-h-0 w-full flex-1">
        <DictionaryTable
          tableId={TABLE_ID}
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
                glyph="tag"
                title={noTagView.title}
                description={noTagView.description}
              >
                <MagneticButton
                  Icon={Plus}
                  color="text"
                  label={createTagButton.ariaLabel.value}
                  disabled={!canWriteTags}
                  onClick={() => setIsCreationModalOpen(true)}
                >
                  {createTagButton.text}
                </MagneticButton>
              </EmptyState>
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
        isScrollable
        title={createTagButton.text}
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
        className="px-4 md:px-10"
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
