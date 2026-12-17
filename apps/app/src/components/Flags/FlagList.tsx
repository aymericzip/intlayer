import type { FlagAPI } from '@intlayer/backend-contract/flag';
import {
  useGetUsers,
  useSession,
  useUpdateFlagValue,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { SearchInput } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { Tag } from '@intlayer/design-system/tag';
import { Flag, RotateCcw, Trash2 } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { DictionaryTable } from '#components/Dashboard/DictionaryListDashboard/DictionaryTable';
import { SortHeader } from '#components/Dashboard/DictionaryListDashboard/SortHeader';
import {
  DatabaseFilterSection,
  DatabaseFilters,
} from '#components/Database/DatabaseFilters';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Database/FilterChoiceList';
import { isProductionEnvironment } from '#components/Database/utils/databaseAccess';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import {
  ConfirmFlagChangeModal,
  type FlagChange,
} from './ConfirmFlagChangeModal';
import { DeleteFlagModal } from './DeleteFlagModal';
import { FlagValueControl } from './FlagValueControl';
import {
  countFlagFilters,
  EMPTY_FLAG_FILTERS,
  FLAG_TYPES,
  FLAG_VALUE_STATES,
  type FlagFilters,
  type FlagSort,
  type FlagSortColumn,
  filterFlags,
  isModifiedFlag,
  sortFlags,
} from './utils/flagFilters';

/**
 * Display names of the members who last changed the flags. Only members of
 * the organization are looked up: reading another user is refused.
 *
 * @param flags - Flags whose authors are shown.
 */
const useFlagAuthorNames = (flags: FlagAPI[]): Map<string, string> => {
  const { session } = useSession();
  const memberIds = session?.organization?.membersIds ?? [];
  const authorIds = [
    ...new Set(
      flags
        .map((flag) => flag.updaterId ?? flag.creatorId)
        .filter((authorId) => memberIds.includes(authorId))
    ),
  ].sort();
  const usersQuery = useGetUsers(
    { ids: authorIds },
    { enabled: authorIds.length > 0 }
  );

  return new Map(
    (usersQuery.data?.data ?? []).map((user) => [
      String(user.id),
      user.name ?? user.email,
    ])
  );
};

type FlagRowsProps = {
  flags: FlagAPI[];
  sort: FlagSort;
  onSort: (column: string) => void;
  authorNames: Map<string, string>;
  canWrite: boolean;
  canDelete: boolean;
  /** Value being saved, by key: shown at once. */
  savingValues: Map<string, FlagAPI['value']>;
  onValueChange: (flag: FlagAPI, value: FlagAPI['value']) => void;
  onDelete: (flag: FlagAPI) => void;
};

/** Flags in the dictionary list style; rows keep the keyboard for controls. */
const FlagRows: FC<FlagRowsProps> = ({
  flags,
  sort,
  onSort,
  authorNames,
  canWrite,
  canDelete,
  savingValues,
  onValueChange,
  onDelete,
}) => {
  const { locale } = useLocale();
  const { list, delete: deleteContent } = useIntlayer('flags-dashboard');
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const renderSortHeader = (column: FlagSortColumn, label: string) => () => (
    <SortHeader
      columnId={column}
      label={label}
      sortBy={sort.sortBy}
      sortOrder={sort.sortOrder}
      onSort={onSort}
    />
  );

  const columns: DataTableColumnDef<FlagAPI>[] = [
    {
      id: 'key',
      header: renderSortHeader('key', list.columns.key.value),
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <span className="group/key flex items-center gap-2 font-medium">
            <Flag className="size-4 shrink-0 text-neutral" aria-hidden />
            <span dir="ltr" className="font-mono" title={row.original.key}>
              {row.original.key}
            </span>
            <CopyButton
              content={row.original.key}
              label={list.copyKey.value}
              className="opacity-0 transition-opacity group-hover/key:opacity-100 focus-visible:opacity-100"
            />
          </span>
          {row.original.description && (
            <span
              className="line-clamp-2 max-w-sm ps-6 whitespace-normal text-neutral"
              title={row.original.description}
            >
              {row.original.description}
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'type',
      header: list.columns.type.value,
      cell: ({ row }) => (
        <Tag color="neutral" size="xs">
          {list.types[row.original.type]}
        </Tag>
      ),
    },
    {
      id: 'value',
      header: list.columns.value.value,
      cell: ({ row }) => {
        const flag = row.original;
        const savingValue = savingValues.get(flag.key);
        const isSaving = savingValues.has(flag.key);
        // A flag gone from the configuration has no effect on the app
        const isEditable = canWrite && flag.isDeclared && !isSaving;

        return (
          <div className="flex items-center gap-1">
            <FlagValueControl
              flag={flag}
              value={isSaving ? (savingValue ?? flag.value) : flag.value}
              disabled={!isEditable}
              onChange={(value) => onValueChange(flag, value)}
            />
            {isEditable && isModifiedFlag(flag) && (
              <PopoverHint hint={list.resetLabel.value} xAlign="end">
                <Button
                  variant="hoverable"
                  color="text"
                  size="icon-sm"
                  Icon={RotateCcw}
                  label={list.resetLabel.value}
                  onClick={() => onValueChange(flag, flag.defaultValue)}
                />
              </PopoverHint>
            )}
          </div>
        );
      },
    },
    {
      id: 'default',
      header: list.columns.default.value,
      cell: ({ row }) => (
        <code dir="ltr" className="text-neutral">
          {String(row.original.defaultValue)}
        </code>
      ),
    },
    {
      id: 'lastUpdate',
      header: renderSortHeader('lastUpdate', list.columns.lastUpdate.value),
      cell: ({ row }) => {
        const authorName = authorNames.get(
          row.original.updaterId ?? row.original.creatorId
        );

        return (
          <div className="flex flex-col">
            <time dateTime={String(row.original.updatedAt)}>
              {dateFormat.format(new Date(row.original.updatedAt))}
            </time>
            {authorName && (
              <span className="text-xs text-neutral">
                {list.updatedBy({ name: authorName })}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        canDelete && !row.original.isDeclared ? (
          <Button
            variant="hoverable"
            color="error"
            size="icon-sm"
            Icon={Trash2}
            label={deleteContent.label.value}
            onClick={() => onDelete(row.original)}
          />
        ) : null,
    },
  ];

  const table = useDataTable({
    data: flags,
    columns,
    getRowId: (flag) => flag.key,
  });

  return (
    <DictionaryTable
      table={table}
      isPending={false}
      noDataFound={list.noFlagsFound.value}
      skeleton={null}
    />
  );
};

type FlagFiltersPanelProps = {
  filters: FlagFilters;
  onChange: (filters: FlagFilters) => void;
};

/** Filters by type and by value state, in the database filters style. */
const FlagFiltersPanel: FC<FlagFiltersPanelProps> = ({ filters, onChange }) => {
  const { filters: labels, list } = useIntlayer('flags-dashboard');
  const valueStateLabels = {
    modified: labels.modified,
    default: labels.default,
  };

  return (
    <>
      <DatabaseFilterSection title={labels.type}>
        <FilterChoiceList
          name="flag-filter-type"
          choices={FLAG_TYPES.map((type) => ({
            value: type,
            label: list.types[type],
          }))}
          selected={filters.types}
          onToggle={(type) =>
            onChange({
              ...filters,
              types: toggleFilterValue(filters.types, type),
            })
          }
        />
      </DatabaseFilterSection>
      <DatabaseFilterSection title={labels.value}>
        <FilterChoiceList
          name="flag-filter-value"
          choices={FLAG_VALUE_STATES.map((valueState) => ({
            value: valueState,
            label: valueStateLabels[valueState],
          }))}
          selected={filters.valueStates}
          onToggle={(valueState) =>
            onChange({
              ...filters,
              valueStates: toggleFilterValue(filters.valueStates, valueState),
            })
          }
        />
      </DatabaseFilterSection>
    </>
  );
};

type PendingFlagAction =
  | ({ type: 'update' } & FlagChange)
  | { type: 'delete'; flagKey: FlagAPI['key'] };

type FlagListProps = {
  flags: FlagAPI[];
};

/**
 * Flags of the environment: search, filters, sortable columns and a control
 * per value. A change in production asks for a confirmation; flags gone from
 * the configuration are grouped apart, read only, and can be deleted.
 */
export const FlagList: FC<FlagListProps> = ({ flags }) => {
  const content = useIntlayer('flags-dashboard');
  const { session } = useSession();
  const updateFlagValueMutation = useUpdateFlagValue();
  const authorNames = useFlagAuthorNames(flags);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FlagFilters>(EMPTY_FLAG_FILTERS);
  const [sort, setSort] = useState<FlagSort>({
    sortBy: 'key',
    sortOrder: 'asc',
  });
  const [pendingAction, setPendingAction] = useState<PendingFlagAction | null>(
    null
  );

  const permissions = session?.permissions ?? [];
  const isProduction = isProductionEnvironment(session?.environment);

  const matches = useMemo(
    () => sortFlags(filterFlags(flags, search, filters), sort),
    [flags, search, filters, sort]
  );
  const declaredFlags = matches.filter((flag) => flag.isDeclared);
  const undeclaredFlags = matches.filter((flag) => !flag.isDeclared);
  const isFiltered = Boolean(search.trim()) || countFlagFilters(filters) > 0;

  const savingValues = new Map<string, FlagAPI['value']>(
    updateFlagValueMutation.isPending && updateFlagValueMutation.variables
      ? [
          [
            updateFlagValueMutation.variables.flagKey,
            updateFlagValueMutation.variables.value,
          ],
        ]
      : []
  );

  /** Production values change after a confirmation, others at once. */
  const handleValueChange = (flag: FlagAPI, value: FlagAPI['value']) => {
    if (value === flag.value) return;

    if (isProduction) {
      setPendingAction({ type: 'update', flag, value });
      return;
    }

    updateFlagValueMutation.mutate({ flagKey: flag.key, value });
  };

  /** A settled request must not close a newer confirmation. */
  const closeConfirmation = () =>
    setPendingAction((current) => (current === pendingAction ? null : current));

  /** Same toggle as the dictionary list: a new column starts ascending. */
  const handleSort = (column: string) =>
    setSort((previous) => ({
      sortBy: column as FlagSortColumn,
      sortOrder:
        previous.sortBy === column && previous.sortOrder === 'asc'
          ? 'desc'
          : 'asc',
    }));

  const rowsProps = {
    sort,
    onSort: handleSort,
    authorNames,
    canWrite: permissions.includes('flag:write'),
    canDelete: permissions.includes('flag:admin'),
    savingValues,
    onValueChange: handleValueChange,
    onDelete: (flag: FlagAPI) =>
      setPendingAction({ type: 'delete', flagKey: flag.key }),
  };

  return (
    <div className="flex flex-col gap-6 text-sm text-text/80">
      <div className="flex max-w-md items-center gap-4 px-10">
        <SearchInput
          name="flags"
          aria-label={content.list.searchPlaceholder.value}
          placeholder={content.list.searchPlaceholder.value}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <DatabaseFilters
          title={content.filters.title.value}
          clearLabel={content.filters.clearAll.value}
          appliedCount={countFlagFilters(filters)}
          onClear={() => setFilters(EMPTY_FLAG_FILTERS)}
        >
          <FlagFiltersPanel filters={filters} onChange={setFilters} />
        </DatabaseFilters>
      </div>

      {matches.length === 0 && (
        <div className="flex min-h-60 items-center justify-center">
          <span className="text-neutral">{content.list.noFlagsFound}</span>
        </div>
      )}
      {declaredFlags.length > 0 && (
        <FlagRows flags={declaredFlags} {...rowsProps} />
      )}
      {undeclaredFlags.length > 0 && (
        <details open={isFiltered} className="flex flex-col gap-3 px-10">
          <summary className="cursor-pointer font-medium">
            {content.undeclared.title({ count: undeclaredFlags.length })}
          </summary>
          <p className="mt-2 text-neutral">{content.undeclared.description}</p>
          <div className="-mx-10 mt-3">
            <FlagRows flags={undeclaredFlags} {...rowsProps} />
          </div>
        </details>
      )}

      <DeleteFlagModal
        flagKey={
          pendingAction?.type === 'delete' ? pendingAction.flagKey : null
        }
        onClose={closeConfirmation}
      />
      <ConfirmFlagChangeModal
        change={pendingAction?.type === 'update' ? pendingAction : null}
        updateFlagValue={updateFlagValueMutation}
        onClose={closeConfirmation}
      />
    </div>
  );
};
