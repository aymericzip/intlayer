import type { DictionaryAPI } from '@intlayer/backend-contract/dictionary';
import { useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { getDictionaryVariantTagLabels } from '@intlayer/design-system/dictionary-field-editor';
import { useFocusUnmergedDictionary } from '@intlayer/design-system/editor';
import { Checkbox } from '@intlayer/design-system/input';
import {
  NumberItemsSelector,
  Pagination,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { Tag } from '@intlayer/design-system/tag';
import type { Dictionary } from '@intlayer/types/dictionary';
import { ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { type FC, Suspense } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { DictionaryLocationBadge } from '#components/Dashboard/DictionaryLocation/DictionaryLocationBadge';
import { DatabaseError } from '#components/Database/DatabaseStates';
import { NoResults } from '#components/EmptyState/NoResults';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { useViewMode } from '#hooks/useViewMode';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { DataTableCard } from './DataTableCard';
import {
  DICTIONARY_KIND_DETAIL_PATH,
  type DictionaryListKind,
} from './dictionaryFilterType';
import { DictionaryListSkeleton } from './DictionaryListSkeleton';
import { DictionaryModals } from './DictionaryModals';
import { DictionaryTable } from './DictionaryTable';
import { DictionaryToolbar } from './DictionaryToolbar';
import { EmptyDictionaries } from './EmptyDictionaries';
import { SortHeader } from './SortHeader';
import { SourceSyncStatus } from './SourceSyncStatus';
import { useDictionaryDashboard } from './useDictionaryDashboard';

type DictionaryListDashboardContentProps = {
  tagKey?: string;
  kind?: DictionaryListKind;
};

export const DictionaryListDashboardContent: FC<
  DictionaryListDashboardContentProps
> = ({ tagKey, kind }) => {
  const dashboard = useDictionaryDashboard({ fixedTag: tagKey, kind });
  const { setFocusedContent } = useFocusUnmergedDictionary();
  const formatDate = useDate();
  const content = useIntlayer('dictionary-list');
  const navigate = useLocalizedNavigate();
  const detailPath = DICTIONARY_KIND_DETAIL_PATH[kind ?? 'dictionary'];
  const { session } = useSession();
  const [viewMode, setViewMode] = useViewMode(
    'intlayer:view-mode:dictionaries'
  );

  const hasDictionaryWritePermission =
    (session?.permissions?.includes('dictionary:admin') ||
      session?.permissions?.includes('dictionary:write')) ??
    false;

  const hasVariantDictionary = dashboard.data.dictionaries.some(
    (dictionary) => getDictionaryVariantTagLabels(dictionary.variant).length > 0
  );
  const hasItemDictionary = dashboard.data.dictionaries.some(
    (dictionary) => dictionary.item !== undefined
  );

  const handleSort = (columnId: string) => {
    const isAsc =
      dashboard.params.sortBy === columnId &&
      dashboard.params.sortOrder === 'asc';
    dashboard.setParams({
      sortBy: columnId,
      sortOrder: isAsc ? 'desc' : 'asc',
      page: 1,
    });
  };

  const columns: DataTableColumnDef<Dictionary>[] = [
    {
      id: 'selection',
      header: ({ table }) => (
        <Checkbox
          name="select-all"
          size="sm"
          color="text"
          checked={table.getIsAllPageRowsSelected()}
          onChange={(e) => table.toggleAllPageRowsSelected(e.target.checked)}
          aria-label={content.selectAll.value}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          name={`select-row-${row.id}`}
          size="sm"
          color="text"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          onChange={(e) => row.toggleSelected(e.target.checked)}
          aria-label={content.selectRow.value}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'id',
      header: content.tableHeaders.id.value,
      cell: ({ row }) => (
        <CopyToClipboard
          text={row.original.id!}
          size={9}
          className="text-nowrap text-neutral"
        >
          {row.original.id}
        </CopyToClipboard>
      ),
    },
    {
      accessorKey: 'key',
      header: () => (
        <SortHeader
          sortBy={dashboard.params.sortBy}
          sortOrder={dashboard.params.sortOrder}
          onSort={handleSort}
          columnId="key"
          label={content.tableHeaders.key.value}
        />
      ),
      cell: ({ row }) => (
        <CopyToClipboard text={row.original.key} size={9} className="font-mono">
          {row.original.key}
        </CopyToClipboard>
      ),
    },
    ...(hasVariantDictionary
      ? [
          {
            id: 'variant',
            header: String(content.qualifierTypes.variant),
            cell: ({ row }) => {
              const variantTagLabels = getDictionaryVariantTagLabels(
                row.original.variant
              );

              if (variantTagLabels.length === 0)
                return <span className="text-neutral">-</span>;

              return (
                <div className="flex flex-wrap gap-1" dir="ltr">
                  {variantTagLabels.map((variantTagLabel) => (
                    <Tag key={variantTagLabel} color="warning" size="xs">
                      {variantTagLabel}
                    </Tag>
                  ))}
                </div>
              );
            },
          } satisfies DataTableColumnDef<Dictionary>,
        ]
      : []),
    ...(hasItemDictionary
      ? [
          {
            id: 'item',
            header: content.tableHeaders.item.value,
            cell: ({ row }) =>
              row.original.item === undefined ? (
                <span className="text-neutral">-</span>
              ) : (
                <Tag color="neutral" size="xs">
                  {row.original.item}
                </Tag>
              ),
          } satisfies DataTableColumnDef<Dictionary>,
        ]
      : []),
    {
      accessorKey: 'title',
      header: () => (
        <SortHeader
          sortBy={dashboard.params.sortBy}
          sortOrder={dashboard.params.sortOrder}
          onSort={handleSort}
          columnId="title"
          label={content.tableHeaders.title.value}
        />
      ),
      cell: ({ row }) =>
        row.original.title ? (
          <div className="font-medium">{row.original.title}</div>
        ) : (
          <span className="text-neutral">-</span>
        ),
    },
    {
      accessorKey: 'description',
      header: content.tableHeaders.description.value,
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
      accessorKey: 'tags',
      header: content.tableHeaders.tags.value,
      cell: ({ row }) => {
        const tags = (row.original as any).tags;
        return (
          <div className="flex flex-wrap gap-1">
            {tags && tags.length > 0 ? (
              tags.map((tag: string) => (
                <Tag key={tag} color="neutral" size="xs">
                  {tag}
                </Tag>
              ))
            ) : (
              <span className="text-neutral">-</span>
            )}
          </div>
        );
      },
    },
    {
      id: 'type',
      header: content.tableHeaders.type.value,
      cell: ({ row }) => {
        const dictionary = row.original;
        const qualifiers: Array<{
          key: 'collection' | 'variant' | 'perLocale';
          color: 'neutral' | 'warning' | 'success';
        }> = [];
        if (dictionary.item !== undefined)
          qualifiers.push({ key: 'collection', color: 'neutral' });
        if (dictionary.variant !== undefined)
          qualifiers.push({ key: 'variant', color: 'warning' });
        // Monolingual dictionary: holds a single locale
        if (dictionary.locale !== undefined)
          qualifiers.push({ key: 'perLocale', color: 'success' });

        if (qualifiers.length === 0)
          return <span className="text-neutral">-</span>;

        return (
          <div className="flex flex-wrap gap-1">
            {qualifiers.map(({ key, color }) => (
              <Tag key={key} color={color} size="xs">
                {String(content.qualifierTypes[key])}
              </Tag>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: 'location',
      header: content.tableHeaders.location.value,
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-neutral">
            <DictionaryLocationBadge location={row.original.location} />
            <SourceSyncStatus
              sourceSync={(row.original as DictionaryAPI).sourceSync}
            />
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: () => (
        <SortHeader
          sortBy={dashboard.params.sortBy}
          sortOrder={dashboard.params.sortOrder}
          onSort={handleSort}
          columnId="createdAt"
          label={content.tableHeaders.createdAt.value}
        />
      ),
      cell: ({ row }) => (
        <div className="text-neutral">
          {(row.original as any).createdAt
            ? formatDate((row.original as any).createdAt)
            : null}
        </div>
      ),
    },
    {
      accessorKey: 'updatedAt',
      header: () => (
        <SortHeader
          sortBy={dashboard.params.sortBy}
          sortOrder={dashboard.params.sortOrder}
          onSort={handleSort}
          columnId="updatedAt"
          label={content.tableHeaders.updatedAt.value}
        />
      ),
      cell: ({ row }) => (
        <div className="text-neutral">
          {(row.original as any).updatedAt
            ? formatDate((row.original as any).updatedAt)
            : null}
        </div>
      ),
    },
    {
      id: 'actions',
      header: content.tableHeaders.actions.value,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <PopoverStatic identifier={`delete-${row.original.id}`}>
            <Button
              variant="hoverable"
              color="error"
              className="ms-auto text-text hover:text-error"
              size="icon-sm"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();

                if (row.original.id) {
                  dashboard.state.setDictionaryToDelete(row.original.id);
                }
              }}
              Icon={Trash2}
              label={content.deleteButton.label.value}
              disabled={!hasDictionaryWritePermission}
            />
            <PopoverStatic.Detail
              xAlign="end"
              identifier={`delete-${row.original.id}`}
            >
              <Container className="p-3">
                <p>{content.deleteButton.popover}</p>
              </Container>
            </PopoverStatic.Detail>
          </PopoverStatic>

          <PopoverStatic identifier={`edit-${row.original.id}`}>
            <Button
              variant="hoverable"
              color="text"
              size="icon-sm"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();

                if (row.original.key) {
                  dashboard.state.setEditingDictionaryKey(row.original.key);
                }
              }}
              Icon={Pencil}
              label={content.editButton.label.value}
              disabled={!hasDictionaryWritePermission}
            />
            <PopoverStatic.Detail
              xAlign="end"
              identifier={`edit-${row.original.id}`}
            >
              <Container className="p-3">
                <p>{content.editButton.popover}</p>
              </Container>
            </PopoverStatic.Detail>
          </PopoverStatic>

          <PopoverStatic identifier={`view-${row.original.id}`}>
            <Button
              variant="hoverable"
              color="text"
              size="icon-sm"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();

                setFocusedContent({
                  dictionaryKey: row.original.key,
                  dictionaryLocalId: row.original.localId,
                  keyPath: [],
                });

                navigate({
                  to: `${detailPath}/$dictionaryKey`,
                  params: {
                    dictionaryKey: row.original.key,
                  },
                });
              }}
              Icon={ArrowRight}
              label={content.viewButton.label.value}
            />
            <PopoverStatic.Detail
              xAlign="end"
              identifier={`view-${row.original.id}`}
            >
              <Container className="p-3">
                <p>{content.viewButton?.popover}</p>
              </Container>
            </PopoverStatic.Detail>
          </PopoverStatic>
        </div>
      ),
    },
  ];

  const table = useDataTable({
    data: dashboard.data.dictionaries,
    columns,
    state: {
      rowSelection: dashboard.state.rowSelection,
      columnVisibility: dashboard.state.columnVisibility,
    },
    onRowSelectionChange: dashboard.state.setRowSelection,
    onColumnVisibilityChange: dashboard.state.setColumnVisibility,
    getRowId: (row) => row.id || row.key,
    enableRowSelection: (row) => !!row.original.id,
  });

  const hasFilters = Boolean(
    dashboard.params.search ||
    (!dashboard.fixedTag && dashboard.params.tags) ||
    (kind !== 'dictionary' && dashboard.params.type) ||
    dashboard.params.location !== 'none'
  );

  if (dashboard.data.isError) {
    return <DatabaseError onRetry={dashboard.actions.refetch} />;
  }

  return (
    <div className="flex size-full flex-1 flex-col gap-6 py-4 text-sm text-text/80">
      <DictionaryToolbar
        dashboard={dashboard}
        table={table}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <DictionaryTable
        table={table}
        isPending={dashboard.data.isPending}
        noDataFound={content.noDictionaryFound.value}
        emptyState={
          hasFilters || dashboard.fixedTag ? (
            <NoResults
              title={content.noDictionaryFound}
              onReset={
                hasFilters
                  ? () =>
                      dashboard.setParams({
                        page: 1,
                        search: '',
                        tags: '',
                        type: '',
                        location: 'none',
                      })
                  : undefined
              }
            />
          ) : (
            <EmptyDictionaries kind={kind} />
          )
        }
        onRowClick={(row) => {
          setFocusedContent({
            dictionaryKey: row.original.key,
            dictionaryLocalId: row.original.localId,
            keyPath: [],
          });
          navigate({
            to: `${detailPath}/$dictionaryKey`,
            params: { dictionaryKey: row.original.key },
          });
        }}
        skeleton={<DictionaryListSkeleton showToolBar={false} />}
        viewMode={viewMode}
        renderCard={(row) => (
          <DataTableCard
            row={row}
            titleColumnId="key"
            bodyColumnIds={['title', 'tags']}
            footerColumnIds={['type', 'location', 'updatedAt']}
          />
        )}
      />
      <DictionaryModals dashboard={dashboard} />
      {dashboard.data.dictionaries.length > 0 && (
        <div className="flex w-full flex-row items-end justify-between px-10">
          <div className="flex flex-col gap-4">
            <ShowingResultsNumberItems
              currentPage={dashboard.params.page}
              pageSize={dashboard.params.pageSize}
              totalItems={dashboard.data.totalItems}
              firstPageExtraItems={dashboard.data.localOnlyCount}
            />
            <NumberItemsSelector
              value={dashboard.params.pageSize.toString()}
              onValueChange={(val) =>
                dashboard.setParams({ pageSize: Number(val), page: 1 })
              }
            />
          </div>
          <Pagination
            currentPage={dashboard.params.page}
            totalPages={dashboard.data.totalPages}
            onPageChange={(page) => dashboard.setParam('page', page)}
          />
        </div>
      )}
    </div>
  );
};

type DictionaryListDashboardProps = {
  tagKey?: string;
  kind?: DictionaryListKind;
};

export const DictionaryListDashboard: FC<DictionaryListDashboardProps> = ({
  tagKey,
  kind,
}) => (
  <Suspense fallback={<DictionaryListSkeleton />}>
    <DictionaryListDashboardContent tagKey={tagKey} kind={kind} />
  </Suspense>
);
