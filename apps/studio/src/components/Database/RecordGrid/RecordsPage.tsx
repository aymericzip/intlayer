import type {
  DatabaseJobAPI,
  DatabaseRecordAPI,
  RecordQueryBody,
} from '@intlayer/backend-contract/database';
import { toCanonicalJson, DATABASE_LIMITS } from '@intlayer/db/core';
import {
  useDatabaseAPI,
  useGetDatabaseJobs,
  useGetDatabaseTableVariants,
  useGetOrganizationStorage,
  useImportDatabaseRecords,
  useQueryDatabaseRecords,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { reorderColumns } from '@intlayer/design-system/hooks';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Upload,
  Layers,
} from '@intlayer/design-system/icons';
import {
  LocaleSwitcherContent,
  LocaleSwitcherContentProvider,
  useLocaleSwitcherContent,
} from '@intlayer/design-system/locale-switcher-content-drop-down';
import {
  NumberItemsSelector,
  ShowingResultsNumberItems,
} from '@intlayer/design-system/pagination';
import { Select } from '@intlayer/design-system/select';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import { type FC, useDeferredValue, useMemo, useRef, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { fetchAllCursors } from '#components/DataTransfer/exportItems';
import { NoResults } from '#components/EmptyState/NoResults';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { ListPaginationLayout } from '#components/ListPagination/ListPagination';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { RecordGridSkeleton } from '../DatabaseSkeletons';
import { DatabaseEmpty } from '../DatabaseStates';
import { isActiveJob, JobProgress } from '../JobProgress';
import { PermissionButton } from '../PermissionButton';
import { TranslationStatusLegend } from '../TranslationStatusBadge';
import { useDatabaseSession } from '../useDatabaseSession';
import type { TableDefinitionState } from '../useTableDefinition';
import {
  applyColumnPreferences,
  type ColumnPreferences,
  getColumnPreferencesKey,
  readColumnPreferences,
  writeColumnPreferences,
} from '../utils/columnPreferences';
import {
  buildWhereInput,
  getFieldFilterDescriptors,
  hasTranslatableTextFilter,
  parseFilterState,
  serializeFilterState,
} from '../utils/fieldFilters';
import { toPortableRecord } from '../utils/recordsExport';
import { getCountedStorageBytes, getStorageLevel } from '../utils/storage';
import { VariantLabel } from '../VariantLabel';
import { BulkActions } from './BulkActions';
import { ColumnSettings } from './ColumnSettings';
import { type ImportMode, ImportRecordsModal } from './ImportRecordsModal';
import { RecordFilters } from './RecordFilters';
import { type GridSort, RecordGrid } from './RecordGrid';
import { TableBanners } from './TableBanners';

/** Search params of the grid: a copied link reopens the same view (UI-04). */
const gridSearchParams = {
  locale: { type: 'stringArray' },
  sortLocale: { type: 'string', fallbackValue: '' },
  search: { type: 'string', fallbackValue: '' },
  filters: { type: 'string', fallbackValue: '' },
  sort: { type: 'string', fallbackValue: '' },
  pageSize: { type: 'number', fallbackValue: 20 },
  /** Cursors of the pages visited, the last one being the current page. */
  cursors: { type: 'stringArray' },
  variant: { type: 'string', fallbackValue: '' },
} as const;

/** Value of the base record in the variant selector. */
const BASE_VARIANT_VALUE = '__base__';

/** Reads `field:direction` from the URL. */
const parseSort = (serialized: string): GridSort | null => {
  const [field, direction] = serialized.split(':');

  return field && (direction === 'asc' || direction === 'desc')
    ? { field, direction }
    : null;
};

/** Fields whose value differs between a record and its variant (UI-44). */
const getOverriddenFields = (
  variantRecords: DatabaseRecordAPI[],
  baseRecords: DatabaseRecordAPI[]
): Map<string, Set<string>> => {
  const baseById = new Map(baseRecords.map((record) => [record._id, record]));

  return new Map(
    variantRecords.map((record) => {
      const baseData = baseById.get(record._id)?.data ?? {};

      return [
        record._id,
        new Set(
          Object.keys(record.data).filter(
            (field) =>
              toCanonicalJson(record.data[field]) !==
              toCanonicalJson(baseData[field])
          )
        ),
      ];
    })
  );
};

type RecordsPageProps = {
  definition: TableDefinitionState;
};

/**
 * Records of a table: filters generated from the schema, sort, locale,
 * cursor pagination, variant view, column preferences, bulk actions and
 * background jobs (UI-20 to UI-28, UI-44, UI-45).
 */
const RecordsView: FC<
  RecordsPageProps & {
    view: ReturnType<typeof useSearchParamState<typeof gridSearchParams>>;
  }
> = ({ definition, view }) => {
  const { table, fields } = definition;
  const { referencePicker, navigation } = useIntlayer('database-common');
  const { grid, pagination, toolbar } = useIntlayer('database-records');
  const navigate = useLocalizedNavigate();
  const { session, can, locales, defaultLocale } = useDatabaseSession();
  const { params, setParams } = view;
  const { selectedLocales } = useLocaleSwitcherContent();
  const importInputRef = useRef<HTMLInputElement>(null);
  const [startedJobs, setStartedJobs] = useState<DatabaseJobAPI[]>([]);
  // Records read from the chosen file, until the import mode is confirmed
  const [pendingImport, setPendingImport] = useState<
    Record<string, unknown>[] | null
  >(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const canReadRecords = can('databaseRecord:read');
  const visibleLocales = selectedLocales.filter((value): value is Locale =>
    locales.some((locale) => locale === value)
  );
  const locale = visibleLocales[0] ?? defaultLocale;
  const filterDescriptors = useMemo(
    () => getFieldFilterDescriptors(fields),
    [fields]
  );
  const filterState = useMemo(
    () => parseFilterState(params.filters),
    [params.filters]
  );
  const textFields = filterDescriptors.filter(
    (descriptor) => descriptor.type === 'text'
  );
  const search = useDeferredValue(params.search);
  const canSearch =
    textFields.length > 0 &&
    textFields.length <= DATABASE_LIMITS.maxFilterConditions;
  const searchTerm = canSearch ? search : '';
  const activeFilterCount = Object.keys(filterState).length;
  const sort = parseSort(params.sort);
  const currentCursor = params.cursors.at(-1);
  const where = buildWhereInput(filterDescriptors, filterState, searchTerm);

  // Variants of the table: the selector only shows when at least one exists
  const tableVariantsQuery = useGetDatabaseTableVariants(table.name, {
    enabled: table.options.variants.enabled,
  });
  const tableVariants = tableVariantsQuery.data?.data?.variants ?? [];
  const hasVariants =
    table.options.variants.enabled && tableVariants.length > 0;
  // The URL holds the key: the name, or the hash of an object variant
  const variant = tableVariants.find(
    (summary) => summary.variantKey === params.variant
  )?.variant;

  // Filtering and sorting use specific translations without flattening the response.
  const filterLocale = hasTranslatableTextFilter(
    filterDescriptors,
    filterState,
    searchTerm
  )
    ? locale
    : undefined;
  if (
    sort &&
    fields.some((field) => field.path === sort.field && field.translatable)
  ) {
    sort.locale =
      visibleLocales.find((value) => value === params.sortLocale) ?? locale;
  }

  /** Filters and sort of the page. */
  const filteredQuery: RecordQueryBody = {
    ...(where ? { where } : {}),
    ...(sort ? { orderBy: { [sort.field]: sort.direction } } : {}),
    filterLocale,
    sortLocale: sort?.locale,
  };

  const recordsQuery = useQueryDatabaseRecords(
    table.name,
    {
      ...filteredQuery,
      limit: params.pageSize,
      withTranslationStatus: true,
      ...(currentCursor ? { cursor: currentCursor } : {}),
      ...(variant ? { variant } : {}),
    },
    { enabled: canReadRecords }
  );
  const records = recordsQuery.data?.data?.records ?? [];
  const nextCursor = recordsQuery.data?.data?.cursor ?? null;

  // Variant view: base values of the same records, to flag overridden cells
  const baseRecordsQuery = useQueryDatabaseRecords(
    table.name,
    {
      where: { _id: { in: records.map((record) => record._id) } },
      limit: params.pageSize,
    },
    { enabled: Boolean(variant) && records.length > 0 }
  );
  const overriddenFieldsByRecord = useMemo(
    () =>
      variant && baseRecordsQuery.data?.data
        ? getOverriddenFields(records, baseRecordsQuery.data.data.records)
        : undefined,
    [variant, records, baseRecordsQuery.data]
  );

  const storageQuery = useGetOrganizationStorage();
  const activeJobsQuery = useGetDatabaseJobs({
    table: table.name,
    active: 'true',
  });
  const databaseAPI = useDatabaseAPI();
  const importRecords = useImportDatabaseRecords();

  // Column preferences, per user and per table (UI-24)
  const preferencesKey = getColumnPreferencesKey(
    session?.user.id ?? 'anonymous',
    session?.project?.id ?? 'none',
    table.name
  );
  const [preferences, setPreferences] = useState<ColumnPreferences | null>(() =>
    readColumnPreferences(preferencesKey)
  );
  const allColumns = [
    '_id',
    ...fields.map((field) => field.path),
    '_updatedAt',
    '_createdAt',
  ];
  const columnPreferences = preferences ?? {
    order: allColumns,
    hidden: ['_updatedAt', '_createdAt'],
  };
  const { ordered, visible } = applyColumnPreferences(
    allColumns,
    columnPreferences
  );
  const savePreferences = (nextPreferences: ColumnPreferences) => {
    setPreferences(nextPreferences);
    writeColumnPreferences(preferencesKey, nextPreferences);
  };

  const storage = storageQuery.data?.data;
  const isStorageFull = storage
    ? getStorageLevel(getCountedStorageBytes(storage), storage.limitBytes) ===
      'full'
    : false;
  const isMigrating = table.status === 'migrating';
  const isWriteBlocked = isMigrating || isStorageFull;
  const hasTranslatableFields = fields.some((field) => field.translatable);
  /** `Nouveau Comments` for the `comments` table. */
  const newRecordLabel = toolbar.newRecord({
    table: formatFieldLabel(table.name),
  }).value;

  const jobs = [
    ...startedJobs,
    ...(activeJobsQuery.data?.data?.jobs ?? []).filter(
      (job) => !startedJobs.some((startedJob) => startedJob.id === job.id)
    ),
  ];

  /** Changing the view goes back to the first page. */
  const updateView = (updates: Partial<typeof params>) =>
    setParams({ ...updates, cursors: [] });

  /** Reads a JSON file: an export of the grid, or a plain array of records. */
  const readImportFile = async (file: File) => {
    const parsed: unknown = JSON.parse(await file.text());
    const importedRecords = (Array.isArray(parsed) ? parsed : []).filter(
      (entry): entry is Record<string, unknown> =>
        typeof entry === 'object' && entry !== null && !Array.isArray(entry)
    );

    setPendingImport(
      importedRecords.map((entry) =>
        // An export holds `{ _id, data, … }`; a plain array holds the content
        typeof entry.data === 'object' && entry.data !== null
          ? { ...(entry.data as Record<string, unknown>), _id: entry._id }
          : entry
      )
    );
  };

  const importPendingRecords = async (mode: ImportMode) => {
    if (!pendingImport) return;

    const result = await importRecords.mutateAsync({
      table: table.name,
      mode,
      records: pendingImport,
    });

    setPendingImport(null);

    if (result.data?.job) {
      const job = result.data.job;

      setStartedJobs((previousJobs) => [job, ...previousJobs]);
    }
  };

  const renderGrid = () => {
    // An organization admin sees the tables, not their content (UI-83)
    if (!canReadRecords) return <DatabaseEmpty title={grid.noRecordAccess} />;
    if (recordsQuery.isPending) return <RecordGridSkeleton />;
    if (recordsQuery.isError) {
      return <PageError onRetry={() => recordsQuery.refetch()} />;
    }
    if (records.length === 0) {
      if (where)
        return (
          <NoResults
            title={grid.noMatch}
            onReset={() => updateView({ search: '', filters: '' })}
          />
        );
      return <DatabaseEmpty title={grid.empty}>{grid.emptyHint}</DatabaseEmpty>;
    }

    return (
      <RecordGrid
        definition={definition}
        records={records}
        columns={visible}
        onColumnsReorder={(columns) =>
          savePreferences({
            ...columnPreferences,
            // The hidden columns keep their place
            order: reorderColumns(ordered, columns),
          })
        }
        locales={visibleLocales.length ? visibleLocales : [defaultLocale]}
        defaultLocale={defaultLocale}
        sort={sort}
        onSortChange={(nextSort) =>
          updateView({
            sortLocale: nextSort?.locale ?? '',
            sort: nextSort ? `${nextSort.field}:${nextSort.direction}` : '',
          })
        }
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        overriddenFieldsByRecord={overriddenFieldsByRecord}
        showVariantCount={hasVariants}
        isWriteBlocked={isWriteBlocked}
        onJobStarted={(job) =>
          setStartedJobs((previousJobs) => [job, ...previousJobs])
        }
      />
    );
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <TableBanners table={table} isStorageFull={isStorageFull} />

      {jobs.filter(isActiveJob).length > 0 && (
        <div className="flex flex-col gap-2">
          {jobs.map((job) => (
            <JobProgress key={job.id} job={job} />
          ))}
        </div>
      )}

      <ListToolbar
        hasSideMargins={false}
        search={
          canSearch
            ? {
                name: 'search',
                placeholder: referencePicker.searchPlaceholder.value,
                value: params.search,
                onChange: (event) => updateView({ search: event.target.value }),
              }
            : undefined
        }
        tools={
          <>
            {filterDescriptors.length > 0 && (
              <FilterMenu
                appliedCount={activeFilterCount}
                onClear={() => updateView({ filters: '' })}
              >
                <RecordFilters
                  descriptors={filterDescriptors}
                  locale={locale}
                  state={filterState}
                  onChange={(nextState) =>
                    updateView({ filters: serializeFilterState(nextState) })
                  }
                />
              </FilterMenu>
            )}
            <ColumnSettings
              ordered={ordered}
              preferences={columnPreferences}
              onChange={savePreferences}
            />
            {hasTranslatableFields && <TranslationStatusLegend />}
          </>
        }
        actions={
          <>
            {hasTranslatableFields && locales.length > 1 && (
              <LocaleSwitcherContent
                size="sm"
                variant="outline"
                color="neutral"
                roundedSize="2xl"
              />
            )}
            {hasVariants && (
              <Select
                value={
                  variant === undefined ? BASE_VARIANT_VALUE : params.variant
                }
                onValueChange={(selected) =>
                  updateView({
                    variant: selected === BASE_VARIANT_VALUE ? '' : selected,
                  })
                }
              >
                <Select.Trigger
                  aria-label={toolbar.variant.value}
                  className="w-auto max-w-80 gap-2"
                >
                  <Layers className="size-4 shrink-0" aria-hidden />
                  <span className="text-neutral">{toolbar.variant}</span>
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value={BASE_VARIANT_VALUE}>
                    {toolbar.baseVariant}
                  </Select.Item>
                  {tableVariants.map((summary) => (
                    <Select.Item
                      key={summary.variantKey}
                      value={summary.variantKey}
                    >
                      <VariantLabel variant={summary.variant} />
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
            )}
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];

                if (file) void readImportFile(file);
                event.target.value = '';
              }}
            />
            {canReadRecords && (
              <ExportButton
                fileName={table.name}
                hasFilters={Boolean(where)}
                selectedItems={records.filter(({ _id }) =>
                  selectedIds.includes(_id)
                )}
                formatItem={toPortableRecord}
                // Without the variant: an import writes the base records
                getItems={({ isFiltered, ...request }) =>
                  fetchAllCursors(async (cursor, limit) => {
                    const { data } = await databaseAPI.queryRecords(
                      table.name,
                      {
                        ...(isFiltered ? filteredQuery : {}),
                        limit,
                        cursor,
                        withTranslationStatus: true,
                      }
                    );

                    return {
                      items: data?.records ?? [],
                      cursor: data?.cursor ?? null,
                    };
                  }, request)
                }
              />
            )}
            <PermissionButton
              permission="databaseRecord:write"
              label={toolbar.importJson.value}
              Icon={Upload}
              variant="hoverable"
              color="text"
              size="icon-lg"
              hint={toolbar.importJson}
              disabled={isWriteBlocked}
              isLoading={importRecords.isPending}
              onClick={() => importInputRef.current?.click()}
            />

            <PermissionButton
              permission="databaseRecord:write"
              label={newRecordLabel}
              Icon={Plus}
              isExpanding
              color="text"
              disabled={isWriteBlocked}
              hint={isWriteBlocked ? toolbar.writeBlocked : undefined}
              onClick={() =>
                navigate({
                  to: '/database/$table/$recordId',
                  params: { table: table.name, recordId: 'new' },
                  search: (previous) => ({
                    ...previous,
                    locale: visibleLocales,
                  }),
                })
              }
            >
              {newRecordLabel}
            </PermissionButton>
          </>
        }
      />
      <ImportRecordsModal
        recordCount={pendingImport?.length ?? null}
        table={table.name}
        canReplace={can('databaseRecord:admin')}
        isLoading={importRecords.isPending}
        onClose={() => setPendingImport(null)}
        onConfirm={(mode) => void importPendingRecords(mode)}
      />
      <BulkActions
        table={table.name}
        selectedIds={selectedIds}
        fields={fields}
        locales={locales}
        isStorageFull={isStorageFull}
        hasTranslatableFields={hasTranslatableFields}
        onDeleted={() => setSelectedIds([])}
        onJobStarted={(job) =>
          setStartedJobs((previousJobs) => [job, ...previousJobs])
        }
      />

      {/* Grows like the dictionary table: the pagination stays at the bottom */}
      <div className="flex flex-1 flex-col">{renderGrid()}</div>

      {canReadRecords && (records.length > 0 || params.cursors.length > 0) && (
        <ListPaginationLayout
          results={
            where ? (
              <span className="text-sm text-neutral tabular-nums">
                {navigation.records}{' '}
                <span dir="ltr">
                  {params.cursors.length * params.pageSize +
                    (records.length ? 1 : 0)}
                  –{params.cursors.length * params.pageSize + records.length}
                </span>
              </span>
            ) : (
              <ShowingResultsNumberItems
                currentPage={params.cursors.length + 1}
                pageSize={params.pageSize}
                totalItems={table.recordCount}
              />
            )
          }
        >
          <NumberItemsSelector
            value={params.pageSize}
            min={20}
            max={100}
            onValueChange={(pageSize) =>
              updateView({ pageSize: Number(pageSize) })
            }
          />
          <div className="flex items-center gap-2">
            <Button
              label={pagination.previous.value}
              variant="hoverable"
              color="text"
              size="custom"
              className="flex size-8 items-center justify-center [&_svg]:size-4"
              Icon={ChevronLeft}
              disabled={params.cursors.length === 0}
              onClick={() =>
                setParams({ cursors: params.cursors.slice(0, -1) })
              }
            />
            <Button
              label={pagination.next.value}
              variant="hoverable"
              color="text"
              size="custom"
              className="flex size-8 items-center justify-center [&_svg]:size-4"
              Icon={ChevronRight}
              disabled={!nextCursor}
              onClick={() =>
                nextCursor &&
                setParams({ cursors: [...params.cursors, nextCursor] })
              }
            />
          </div>
        </ListPaginationLayout>
      )}
    </div>
  );
};

/** Reuse the dictionary's persisted selection unless the URL specifies locales. */
export const RecordsPage: FC<RecordsPageProps> = ({ definition }) => {
  const { locales, defaultLocale } = useDatabaseSession();
  const view = useSearchParamState(gridSearchParams);
  const { params, setParams } = view;
  return (
    <LocaleSwitcherContentProvider
      availableLocales={locales}
      defaultSelectedLocales={[defaultLocale]}
      selectedLocales={
        params.locale.length ? [...new Set(params.locale)] : undefined
      }
      onSelectedLocalesChange={(selection) =>
        setParams({
          locale: selection,
          sortLocale: selection.some((value) => value === params.sortLocale)
            ? params.sortLocale
            : '',
          cursors: [],
        })
      }
    >
      <RecordsView definition={definition} view={view} />
    </LocaleSwitcherContentProvider>
  );
};
