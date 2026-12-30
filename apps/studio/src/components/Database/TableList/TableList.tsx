import type {
  DatabaseTableAPI,
  DatabaseTableStatus,
} from '@intlayer/backend-contract/database';
import { useGetTags } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import {
  ArrowRight,
  List,
  Table2,
  Workflow,
} from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { ViewSwitch } from '@intlayer/design-system/switch-selector';
import { Tag } from '@intlayer/design-system/tag';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { RowSelectionState } from '@tanstack/react-table';
import {
  type FC,
  type MouseEvent,
  type ReactNode,
  useMemo,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { ColumnsPopover } from '#components/ColumnsPopover/ColumnsPopover';
import { DictionaryTable } from '#components/Dashboard/DictionaryListDashboard/DictionaryTable';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { NoResults } from '#components/EmptyState/NoResults';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Filters/FilterChoiceList';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { FilterSection } from '#components/Filters/FilterSection';
import { getSelectionColumn } from '#components/RowSelection/selectionColumn';
import { useColumnOrder } from '#hooks/useColumnOrder';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { getNextSort } from '#utils/getNextSort';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { TableDiagram } from '../TableDiagram/TableDiagram';
import { formatBytes } from '../utils/storage';
import {
  countTableFilters,
  EMPTY_TABLE_FILTERS,
  filterTables,
  TABLE_STATUSES,
  TABLE_STORAGES,
  type TableFilters,
} from '../utils/tableFilters';
import { TableBulkActions } from './TableBulkActions';

const PERCENT_FORMAT = { style: 'percent' } as const;

type TableListProps = {
  tables: DatabaseTableAPI[];
};

/** Ways to look at the tables: rows, or a class diagram of their references. */
export type TableListView = 'list' | 'diagram';

/** Last view chosen, kept across visits like the dictionary editor view. */
const VIEW_STORAGE_KEY = 'intlayer:database:tables-view';

/** Columns the list can be sorted by. */
export type TableSortColumn = 'name' | 'records' | 'size' | 'lastPush';

/** Sort of the list, toggled like the dictionary list. */
export type TableSort = {
  sortBy: TableSortColumn;
  sortOrder: 'asc' | 'desc';
};

/** Tag color of each status, next to its localized label. */
const STATUS_COLORS = {
  active: 'success',
  archived: 'neutral',
  migrating: 'warning',
} as const satisfies Record<DatabaseTableStatus, string>;

/** Value a column sorts on. */
const getSortValue = (
  table: DatabaseTableAPI,
  column: TableSortColumn
): string | number => {
  switch (column) {
    case 'name':
      return table.name.toLowerCase();
    case 'records':
      return table.recordCount;
    case 'size':
      return table.storageBytes;
    case 'lastPush':
      return table.lastPushedAt ? Date.parse(table.lastPushedAt) : 0;
  }
};

/**
 * Sorts the tables of the list.
 *
 * @param tables - Tables to sort.
 * @param sort - Column and direction.
 */
export const sortTables = (
  tables: DatabaseTableAPI[],
  { sortBy, sortOrder }: TableSort
): DatabaseTableAPI[] => {
  const direction = sortOrder === 'asc' ? 1 : -1;

  return [...tables].sort((first, second) => {
    const firstValue = getSortValue(first, sortBy);
    const secondValue = getSortValue(second, sortBy);

    if (firstValue === secondValue) return 0;

    return firstValue > secondValue ? direction : -direction;
  });
};

/** Share of translated values per locale, as `FR 80 %`. */
const TranslationRatios: FC<{ table: DatabaseTableAPI }> = ({ table }) => {
  const formatNumber = useNumber();
  const entries = Object.entries(table.translatedRatioByLocale ?? {});

  if (entries.length === 0) return <span className="text-neutral">-</span>;

  return (
    <div className="flex max-w-xs flex-wrap gap-1">
      {entries.map(([ratioLocale, ratio]) => (
        <Tag key={ratioLocale} color="neutral" size="xs">
          <span dir="ltr" className="uppercase">
            {ratioLocale}
          </span>{' '}
          <span className="tabular-nums">
            {formatNumber(ratio, PERCENT_FORMAT)}
          </span>
        </Tag>
      ))}
    </div>
  );
};

/** Identifies the list, whose columns can be reordered. */
const TABLE_ID = 'database-tables';

/** Columns the user can move, in the default order. All but the name can be hidden. */
const TABLE_COLUMNS = [
  'name',
  'records',
  'size',
  'version',
  'lastPush',
  'translated',
  'tags',
  'status',
] as const;

type TableColumn = (typeof TABLE_COLUMNS)[number];

type TableRowsProps = {
  tables: DatabaseTableAPI[];
  sort: TableSort;
  onSort: (column: string) => void;
  /** Hidden columns are `false`. */
  columnVisibility: Partial<Record<TableColumn, boolean>>;
  /** Display name of each tag key. */
  tagNames: Map<string, string>;
  /** Checked tables, by name, shared by current and archived tables. */
  rowSelection: RowSelectionState;
  onRowSelectionChange: (selection: RowSelectionState) => void;
};

/** Tables in the dictionary list style: sortable headers, clickable rows. */
const TableRows: FC<TableRowsProps> = ({
  tables,
  sort,
  onSort,
  columnVisibility,
  tagNames,
  rowSelection,
  onRowSelectionChange,
}) => {
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const navigate = useLocalizedNavigate();
  const { tableList } = useIntlayer('database-tables-page');
  const { navigation } = useIntlayer('database-common');
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

  const renderSortHeader = (column: TableSortColumn, label: string) => () => (
    <SortHeader
      columnId={column}
      label={label}
      sortBy={sort.sortBy}
      sortOrder={sort.sortOrder}
      onSort={onSort}
    />
  );

  const columns: DataTableColumnDef<DatabaseTableAPI>[] = [
    getSelectionColumn(),
    {
      id: 'name',
      header: renderSortHeader('name', tableList.columns.name.value),
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-2 font-medium">
            <Table2 className="size-4 shrink-0 text-neutral" aria-hidden />
            <span dir="ltr" className="font-mono" title={row.original.name}>
              {row.original.name}
            </span>
          </span>
          {row.original.description && (
            <span
              className="line-clamp-2 max-w-xs ps-6 whitespace-normal text-neutral"
              title={row.original.description}
            >
              {row.original.description}
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'records',
      header: renderSortHeader('records', tableList.columns.records.value),
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatNumber(row.original.recordCount)}
        </span>
      ),
    },
    {
      id: 'size',
      header: renderSortHeader('size', tableList.columns.size.value),
      cell: ({ row }) => (
        <span className="tabular-nums">
          {formatBytes(row.original.storageBytes, locale)}
        </span>
      ),
    },
    {
      id: 'version',
      header: tableList.columns.version.value,
      cell: ({ row }) => (
        <Tag color="neutral" size="xs">
          <span dir="ltr">v{row.original.version}</span>
        </Tag>
      ),
    },
    {
      id: 'lastPush',
      header: renderSortHeader('lastPush', tableList.columns.lastPush.value),
      cell: ({ row }) =>
        row.original.lastPushedAt ? (
          <div className="flex flex-col">
            <time dateTime={row.original.lastPushedAt}>
              {dateFormat.format(new Date(row.original.lastPushedAt))}
            </time>
            {row.original.lastPushedBy && (
              <span className="text-xs text-neutral">
                {row.original.lastPushedBy.name ?? row.original.lastPushedBy.id}
              </span>
            )}
          </div>
        ) : (
          <span className="text-neutral">-</span>
        ),
    },
    {
      id: 'translated',
      header: tableList.columns.translated.value,
      cell: ({ row }) => <TranslationRatios table={row.original} />,
    },
    {
      id: 'tags',
      header: tableList.columns.tags.value,
      cell: ({ row }) =>
        row.original.options.tags?.length ? (
          <div className="flex max-w-xs flex-wrap gap-1">
            {row.original.options.tags.map((tag) => (
              <Tag key={tag} color="neutral" size="xs">
                {tagNames.get(tag) ?? tag}
              </Tag>
            ))}
          </div>
        ) : (
          <span className="text-neutral">-</span>
        ),
    },
    {
      id: 'status',
      header: tableList.columns.status.value,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          <Tag color={STATUS_COLORS[row.original.status]} size="xs">
            {tableList.statuses[row.original.status]}
          </Tag>
          <Tag color="neutral" size="xs">
            {tableList.storages[row.original.storage]}
          </Tag>
        </div>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        // Same arrow and hover detail as the dictionary list
        <PopoverHint hint={tableList.viewButton.popover} xAlign="end">
          <Button
            variant="hoverable"
            color="text"
            size="icon-sm"
            Icon={ArrowRight}
            label={tableList.viewButton.label.value}
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              navigate({
                to: '/database/$table',
                params: { table: row.original.name },
              });
            }}
          />
        </PopoverHint>
      ),
    },
  ];

  const table = useDataTable({
    data: tables,
    columns,
    getRowId: (row) => row.name,
    state: { columnVisibility, rowSelection },
    onRowSelectionChange: (updater) =>
      onRowSelectionChange(
        typeof updater === 'function' ? updater(rowSelection) : updater
      ),
    enableRowSelection: true,
  });

  return (
    <DictionaryTable
      tableId={TABLE_ID}
      table={table}
      isPending={false}
      noDataFound={navigation.noTablesFound.value}
      onRowClick={(row) =>
        navigate({
          to: '/database/$table',
          params: { table: row.original.name },
        })
      }
    />
  );
};

type TableFiltersPanelProps = {
  tables: DatabaseTableAPI[];
  filters: TableFilters;
  onChange: (filters: TableFilters) => void;
  tagNames: Map<string, string>;
};

/** Filters of the list, in the style of the dictionary filters. */
const TableFiltersPanel: FC<TableFiltersPanelProps> = ({
  tables,
  filters,
  onChange,
  tagNames,
}) => {
  const { tableList } = useIntlayer('database-tables-page');
  const { filters: labels } = tableList;
  const usedTags = [
    ...new Set(tables.flatMap((table) => table.options.tags ?? [])),
  ].sort((first, second) =>
    (tagNames.get(first) ?? first).localeCompare(tagNames.get(second) ?? second)
  );

  /** Toggles one value of one filter. */
  const toggle = <TKey extends keyof TableFilters>(
    key: TKey,
    value: TableFilters[TKey][number]
  ) =>
    onChange({
      ...filters,
      [key]: toggleFilterValue<TableFilters[TKey][number]>(filters[key], value),
    });

  const groups: { id: string; title: ReactNode; content: ReactNode }[] = [
    {
      id: 'tags',
      title: labels.tags,
      content: usedTags.length ? (
        <FilterChoiceList
          name="table-filter-tag"
          choices={usedTags.map((tag) => ({
            value: tag,
            label: tagNames.get(tag) ?? tag,
          }))}
          selected={filters.tags}
          onToggle={(tag) => toggle('tags', tag)}
        />
      ) : (
        <p className="text-xs text-neutral">{labels.noTags}</p>
      ),
    },
    {
      id: 'status',
      title: labels.status,
      content: (
        <FilterChoiceList
          name="table-filter-status"
          choices={TABLE_STATUSES.map((status) => ({
            value: status,
            label: tableList.statuses[status],
          }))}
          selected={filters.statuses}
          onToggle={(status) => toggle('statuses', status)}
        />
      ),
    },
    {
      id: 'storage',
      title: labels.storage,
      content: (
        <FilterChoiceList
          name="table-filter-storage"
          choices={TABLE_STORAGES.map((storage) => ({
            value: storage,
            label: tableList.storages[storage],
          }))}
          selected={filters.storages}
          onToggle={(storage) => toggle('storages', storage)}
        />
      ),
    },
    {
      id: 'translation',
      title: labels.translation,
      content: (
        <FilterChoiceList
          name="table-filter-translation"
          choices={[
            { value: 'complete', label: labels.complete },
            { value: 'incomplete', label: labels.incomplete },
          ]}
          selected={filters.translations}
          onToggle={(translation) => toggle('translations', translation)}
        />
      ),
    },
    {
      id: 'records',
      title: labels.records,
      content: (
        <FilterChoiceList
          name="table-filter-content"
          choices={[
            { value: 'withRecords', label: labels.withRecords },
            { value: 'empty', label: labels.empty },
          ]}
          selected={filters.contents}
          onToggle={(content) => toggle('contents', content)}
        />
      ),
    },
  ];

  return groups.map(({ id, title, content }) => (
    <FilterSection key={id} title={title}>
      {content}
    </FilterSection>
  ));
};

/**
 * Tables of the environment (UI-10), in the style of the dictionary list:
 * search, filters (tags, status, storage, translation, content) and visible
 * columns. Archived tables are grouped in a collapsible section, closed by
 * default (UI-11).
 */
export const TableList: FC<TableListProps> = ({ tables }) => {
  const { navigation } = useIntlayer('database-common');
  const { tableList } = useIntlayer('database-tables-page');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TableFilters>(EMPTY_TABLE_FILTERS);
  const [columnVisibility, setColumnVisibility] = useState<
    Partial<Record<TableColumn, boolean>>
  >({});
  const { orderedColumnIds, onReorder } = useColumnOrder(
    TABLE_ID,
    TABLE_COLUMNS
  );
  const [sort, setSort] = useState<TableSort>({
    sortBy: 'name',
    sortOrder: 'asc',
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const tagsQuery = useGetTags({ pageSize: 100 });
  const [view, setView] = usePersistedStore<TableListView>(
    VIEW_STORAGE_KEY,
    'list'
  );
  const { views } = useIntlayer('database-table-diagram');
  const tagNames = new Map(
    (tagsQuery.data?.data ?? []).map((tag) => [tag.key, tag.name ?? tag.key])
  );
  const query = search.trim().toLowerCase();
  const filteredTables = useMemo(
    () =>
      filterTables(
        tables.filter((table) =>
          [table.name, formatFieldLabel(table.name), table.description].some(
            (value) => value?.toLowerCase().includes(query)
          )
        ),
        filters
      ),
    [tables, query, filters]
  );
  const matches = sortTables(filteredTables, sort);
  // Archived tables clutter the diagram: drawn only when filtered on
  const diagramTables = useMemo(
    () =>
      filteredTables.filter(
        (table) =>
          table.status !== 'archived' || filters.statuses.includes('archived')
      ),
    [filteredTables, filters.statuses]
  );
  const isDiagram = view === 'diagram';
  const currentTables = matches.filter((table) => table.status !== 'archived');
  const archivedTables = matches.filter((table) => table.status === 'archived');
  const isFiltered = Boolean(query) || countTableFilters(filters) > 0;

  /** Same toggle as the dictionary list: a new column starts ascending. */
  const handleSort = (column: string) =>
    setSort((previous) => getNextSort(previous, column as TableSortColumn));

  const selectedTables = matches.filter((table) => rowSelection[table.name]);
  const rowsProps = {
    sort,
    onSort: handleSort,
    columnVisibility,
    tagNames,
    rowSelection,
    onRowSelectionChange: setRowSelection,
  };

  return (
    <div className="flex flex-col gap-6 text-sm text-text/80">
      <div className="flex items-center justify-between gap-4 px-4 max-lg:flex-wrap max-lg:gap-y-3 md:px-10">
        <div className="flex flex-1 items-center gap-4 max-lg:contents">
          <div className="w-full max-w-md max-lg:max-w-none">
            <SearchInput
              name="tables"
              aria-label={navigation.searchTables.value}
              placeholder={navigation.searchTables.value}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <FilterMenu
              appliedCount={countTableFilters(filters)}
              onClear={() => setFilters(EMPTY_TABLE_FILTERS)}
            >
              <TableFiltersPanel
                tables={tables}
                filters={filters}
                onChange={setFilters}
                tagNames={tagNames}
              />
            </FilterMenu>
            {!isDiagram && (
              <ColumnsPopover
                identifier="database-table-columns"
                title={tableList.columnsTitle.value}
                columns={orderedColumnIds.map((column) => ({
                  id: column,
                  label: tableList.columns[column],
                  isVisible: columnVisibility[column] !== false,
                  isRequired: column === 'name',
                }))}
                onVisibilityChange={(column, isVisible) =>
                  setColumnVisibility((previous) => ({
                    ...previous,
                    [column]: isVisible,
                  }))
                }
                onReorder={onReorder}
              />
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 max-lg:ms-auto max-lg:flex-wrap max-lg:justify-end">
          {!isDiagram && (
            <TableBulkActions
              tables={selectedTables}
              onDone={() => setRowSelection({})}
            />
          )}
          <ViewSwitch<TableListView>
            label={views.label.value}
            options={[
              { value: 'list', label: views.list.value, Icon: List },
              {
                value: 'diagram',
                label: views.diagram.value,
                Icon: Workflow,
              },
            ]}
            value={view}
            onChange={setView}
          />
        </div>
      </div>
      {(isDiagram ? diagramTables : matches).length === 0 && (
        <NoResults
          title={navigation.noTablesFound}
          onReset={
            isFiltered
              ? () => {
                  setSearch('');
                  setFilters(EMPTY_TABLE_FILTERS);
                }
              : undefined
          }
        />
      )}
      {isDiagram && diagramTables.length > 0 && (
        <div className="px-4 md:px-10">
          <TableDiagram tables={diagramTables} />
        </div>
      )}
      {!isDiagram && currentTables.length > 0 && (
        <TableRows tables={currentTables} {...rowsProps} />
      )}
      {!isDiagram && archivedTables.length > 0 && (
        <details
          open={isFiltered}
          className="flex flex-col gap-3 px-4 md:px-10"
        >
          <summary className="cursor-pointer font-medium">
            {tableList.archived({ count: archivedTables.length })}
          </summary>
          <div className="-mx-4 mt-3 md:-mx-10">
            <TableRows tables={archivedTables} {...rowsProps} />
          </div>
        </details>
      )}
    </div>
  );
};
