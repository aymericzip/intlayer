import type {
  ExperimentAPI,
  ExperimentStatus,
} from '@intlayer/backend-contract/experiment';
import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { useGetFlags } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ArrowRight, FlaskConical, Plus } from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { App_Dashboard_Experiment_Path } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import { type FC, type MouseEvent, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ColumnsPopover } from '#components/ColumnsPopover/ColumnsPopover';
import { DataTableCard } from '#components/Dashboard/DictionaryListDashboard/DataTableCard';
import { DictionaryTable } from '#components/Dashboard/DictionaryListDashboard/DictionaryTable';
import { EmptyCell } from '#components/Dashboard/DictionaryListDashboard/EmptyCell';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import { NoResults } from '#components/EmptyState/NoResults';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Filters/FilterChoiceList';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { FilterSection } from '#components/Filters/FilterSection';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import { useColumnOrder } from '#hooks/useColumnOrder';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { useViewMode, type ViewMode } from '#hooks/useViewMode';
import { getNextSort } from '#utils/getNextSort';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { ExperimentStatusTag } from './ExperimentStatusTag';
import {
  EXPERIMENT_STATUSES,
  type ExperimentSort,
  type ExperimentSortColumn,
  filterExperiments,
  formatCount,
  getPrimaryGoal,
  sortExperiments,
} from './utils/experimentUtils';

/** Identifies the list, whose columns can be reordered. */
const TABLE_ID = 'experiments';

/** Columns the user can move, in the default order. All but the name can be hidden. */
const EXPERIMENT_COLUMNS = [
  'name',
  'flag',
  'targets',
  'arms',
  'status',
  'goal',
  'exposed',
  'verdict',
  'updated',
] as const;

type ExperimentColumn = (typeof EXPERIMENT_COLUMNS)[number];

/** Secondary columns start hidden: the tabs of the experiment show them. */
const DEFAULT_COLUMN_VISIBILITY: Partial<Record<ExperimentColumn, boolean>> = {
  targets: false,
  arms: false,
};

type ExperimentRowsProps = {
  experiments: ExperimentAPI[];
  flagsByKey: Map<string, FlagAPI>;
  sort: ExperimentSort;
  onSort: (column: string) => void;
  /** Hidden columns are `false`. */
  columnVisibility: Partial<Record<ExperimentColumn, boolean>>;
  viewMode: ViewMode;
};

/** Rows of the list, in the dictionary list style: a row opens its experiment. */
const ExperimentRows: FC<ExperimentRowsProps> = ({
  experiments,
  flagsByKey,
  sort,
  onSort,
  columnVisibility,
  viewMode,
}) => {
  const { locale } = useLocale();
  const navigate = useLocalizedNavigate();
  const { list, verdict } = useIntlayer('experiments-dashboard');
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

  const openExperiment = (experimentKey: string) =>
    navigate({ to: App_Dashboard_Experiment_Path, params: { experimentKey } });

  const renderSortHeader =
    (column: ExperimentSortColumn, label: string) => () => (
      <SortHeader
        columnId={column}
        label={label}
        sortBy={sort.sortBy}
        sortOrder={sort.sortOrder}
        onSort={onSort}
      />
    );

  const columns: DataTableColumnDef<ExperimentAPI>[] = [
    {
      id: 'name',
      header: renderSortHeader('name', list.columns.name.value),
      cell: ({ row }) => (
        <span className="flex items-center gap-2 font-medium">
          <FlaskConical className="size-4 shrink-0 text-neutral" aria-hidden />
          <span
            dir="auto"
            className="max-w-64 truncate"
            title={row.original.name}
          >
            {row.original.name}
          </span>
        </span>
      ),
    },
    {
      id: 'flag',
      header: list.columns.flag.value,
      cell: ({ row }) => (
        <code dir="ltr" className="text-neutral">
          {row.original.flagKey}
        </code>
      ),
    },
    {
      id: 'targets',
      header: list.columns.targets.value,
      cell: ({ row }) => {
        const content = flagsByKey.get(row.original.flagKey)?.content;
        const targets = [
          ...(content?.dictionaries ?? []),
          ...(content?.tables ?? []),
        ];

        if (targets.length === 0) return <EmptyCell />;

        return (
          <span dir="ltr" className="line-clamp-2 max-w-48 whitespace-normal">
            {targets.join(', ')}
          </span>
        );
      },
    },
    {
      id: 'arms',
      header: list.columns.arms.value,
      cell: ({ row }) => list.armsCount({ count: row.original.arms.length }),
    },
    {
      id: 'status',
      header: list.columns.status.value,
      cell: ({ row }) => <ExperimentStatusTag status={row.original.status} />,
    },
    {
      id: 'goal',
      header: list.columns.goal.value,
      cell: ({ row }) => {
        const goal = getPrimaryGoal(row.original.goals);

        return goal ? (
          <code dir="ltr">{goal.key}</code>
        ) : (
          <span className="text-neutral">{list.noGoal}</span>
        );
      },
    },
    {
      id: 'exposed',
      header: renderSortHeader('exposed', list.columns.exposed.value),
      cell: ({ row }) =>
        row.original.summary ? (
          <span className="tabular-nums">
            {formatCount(row.original.summary.exposed, locale)}
          </span>
        ) : (
          <EmptyCell />
        ),
    },
    {
      id: 'verdict',
      header: list.columns.verdict.value,
      cell: ({ row }) => {
        const { status, summary } = row.original;

        if (summary?.verdict === 'winner') {
          return (
            <Tag color="success" size="xs">
              {verdict.winner}
            </Tag>
          );
        }

        // Started without a summary yet: the data is still being collected
        return (
          <span className="text-neutral">
            {
              verdict[
                summary?.verdict ?? (status === 'draft' ? 'none' : 'collecting')
              ]
            }
          </span>
        );
      },
    },
    {
      id: 'updated',
      header: renderSortHeader('updated', list.columns.updated.value),
      cell: ({ row }) => (
        <time
          dateTime={String(row.original.updatedAt)}
          className="text-neutral"
        >
          {dateFormat.format(new Date(row.original.updatedAt))}
        </time>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        // Same arrow and hover detail as the dictionary list
        <PopoverHint hint={list.viewDetails.value} xAlign="end">
          <Button
            variant="hoverable"
            color="text"
            size="icon-sm"
            className="rtl-mirror-icons"
            Icon={ArrowRight}
            label={list.viewDetails.value}
            onClick={(event: MouseEvent) => {
              event.stopPropagation();
              openExperiment(row.original.key);
            }}
          />
        </PopoverHint>
      ),
    },
  ];

  const table = useDataTable({
    data: experiments,
    columns,
    state: { columnVisibility },
    getRowId: (experiment) => experiment.key,
  });

  return (
    <DictionaryTable
      tableId={TABLE_ID}
      table={table}
      isPending={false}
      noDataFound={list.noneFound.value}
      onRowClick={(row) => openExperiment(row.original.key)}
      viewMode={viewMode}
      renderCard={(row) => (
        <DataTableCard
          row={row}
          titleColumnId="name"
          bodyColumnIds={['flag', 'status', 'goal', 'targets', 'arms']}
          footerColumnIds={['exposed', 'verdict', 'updated']}
        />
      )}
    />
  );
};

type ExperimentListProps = {
  experiments: ExperimentAPI[];
  canWrite: boolean;
  /** Opens the creation modal. */
  onCreate: () => void;
};

/** Experiments of the environment: search, status filter and the table. */
export const ExperimentList: FC<ExperimentListProps> = ({
  experiments,
  canWrite,
  onCreate,
}) => {
  const { list, status, actions } = useIntlayer('experiments-dashboard');
  const flagsQuery = useGetFlags();
  const [viewMode, setViewMode] = useViewMode('intlayer:view-mode:experiments');
  const [search, setSearch] = useState('');
  const [statuses, setStatuses] = useState<ExperimentStatus[]>([]);
  const [sort, setSort] = useState<ExperimentSort>({
    sortBy: 'updated',
    sortOrder: 'desc',
  });
  const { orderedColumnIds, onReorder } = useColumnOrder(
    TABLE_ID,
    EXPERIMENT_COLUMNS
  );
  const [columnVisibility, setColumnVisibility] = useState(
    DEFAULT_COLUMN_VISIBILITY
  );

  const flagsByKey = useMemo(
    () =>
      new Map((flagsQuery.data?.data ?? []).map((flag) => [flag.key, flag])),
    [flagsQuery.data]
  );
  const matches = useMemo(
    () =>
      sortExperiments(filterExperiments(experiments, search, statuses), sort),
    [experiments, search, statuses, sort]
  );

  /** Same toggle as the dictionary list: a new column starts ascending. */
  const handleSort = (column: string) =>
    setSort((previous) =>
      getNextSort(previous, column as ExperimentSortColumn)
    );

  return (
    <div className="flex flex-col gap-6 text-sm text-text/80">
      <div className="flex items-center justify-between gap-4 px-4 max-lg:flex-wrap max-lg:gap-y-3 md:px-10">
        <div className="flex flex-1 items-center gap-4 max-lg:contents">
          <div className="w-full max-w-md max-lg:max-w-none">
            <SearchInput
              name="experiments"
              aria-label={list.searchPlaceholder.value}
              placeholder={list.searchPlaceholder.value}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <FilterMenu
              appliedCount={statuses.length}
              onClear={() => setStatuses([])}
            >
              <FilterSection title={list.statusFilter}>
                <FilterChoiceList
                  name="experiment-filter-status"
                  choices={EXPERIMENT_STATUSES.map((value) => ({
                    value,
                    label: status[value],
                  }))}
                  selected={statuses}
                  onToggle={(value) =>
                    setStatuses(toggleFilterValue(statuses, value))
                  }
                />
              </FilterSection>
            </FilterMenu>
            <ColumnsPopover
              identifier="experiment-columns"
              title={list.columnsTitle.value}
              columns={orderedColumnIds.map((column) => ({
                id: column,
                label: list.columns[column],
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
          </div>
        </div>
        <div className="flex items-center gap-2 max-lg:ms-auto">
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
          {canWrite && (
            <Button
              color="text"
              Icon={Plus}
              isExpanding
              label={actions('create').value}
              onClick={onCreate}
            >
              {actions('create')}
            </Button>
          )}
        </div>
      </div>

      {matches.length === 0 ? (
        <NoResults
          title={list.noneFound}
          onReset={() => {
            setSearch('');
            setStatuses([]);
          }}
        />
      ) : (
        <ExperimentRows
          experiments={matches}
          flagsByKey={flagsByKey}
          sort={sort}
          onSort={handleSort}
          columnVisibility={columnVisibility}
          viewMode={viewMode}
        />
      )}
    </div>
  );
};
