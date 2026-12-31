import type {
  GetScannedHostsResult,
  GetTechnologyUsageResult,
  ScannedHostSummary,
  TechnologyUsage,
} from '@intlayer/backend-contract/scan';
import {
  useAuditAPI,
  useGetScannedHosts,
  useGetTechnologyUsage,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { X } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { EmptyState } from '@intlayer/design-system/studio';
import { keepPreviousData } from '@tanstack/react-query';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { fetchAllPages } from '#components/DataTransfer/exportItems';
import { FilterPills } from '#components/Filters/FilterPills';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { PageError } from '#components/PageStates/PageStates';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { useSearchParamState } from '#hooks/useSearchParamState';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { AdminDataTable } from '../AdminDataTable';
import { AdminListPagination } from '../AdminListPagination';
import { ScannedHostDetail } from './ScannedHostDetail';
import { TechnologyTags } from './TechnologyTags';
import { TechnologyUsageList } from './TechnologyUsageList';

type TechnologyCategory = TechnologyUsage['category'];

/** Category tabs, in display order (`all` lists every technology). */
const CATEGORY_FILTERS = [
  'i18n-library',
  'tms',
  'translation-proxy',
  'framework',
  'cms',
  'all',
] as const satisfies readonly (TechnologyCategory | 'all')[];

type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

/** Narrow a search-param value to a {@link CategoryFilter}. */
const toCategoryFilter = (value: string | undefined): CategoryFilter =>
  CATEGORY_FILTERS.find((category) => category === value) ?? 'i18n-library';

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'admin-scans';

/**
 * Admin report of the scanned websites, stored per host: which i18n library,
 * TMS, translation proxy and framework each host uses, with its scan history.
 */
export const ScansAdminPageContent: FC = () => {
  const formatDate = useDate();
  const {
    categories,
    usageTitle,
    usageDescription,
    hostsTitle,
    clearTechnologyFilter,
    searchPlaceholder,
    tableHeaders,
    modalTitle,
    noData,
  } = useIntlayer('scans-admin-page');

  const { params, setParam, setParams } = useSearchParamState({
    category: { type: 'string', fallbackValue: 'i18n-library' },
    technologyId: { type: 'string', fallbackValue: undefined },
    search: { type: 'string', fallbackValue: undefined },
    host: { type: 'string', fallbackValue: undefined },
    page: { type: 'number', fallbackValue: 1 },
    pageSize: { type: 'number', fallbackValue: 20 },
  });

  const categoryFilter = toCategoryFilter(params.category);
  const technologyId = params.technologyId || undefined;
  const category = categoryFilter === 'all' ? undefined : categoryFilter;
  const selectedHost = params.host || undefined;

  const technologyUsageQuery = useGetTechnologyUsage({ category });
  const auditAPI = useAuditAPI();
  const hostFilters = {
    ...(technologyId ? { technologyId } : category ? { category } : {}),
    ...(params.search ? { search: params.search } : {}),
  };
  const scannedHostsQuery = useGetScannedHosts(
    {
      ...hostFilters,
      page: params.page.toString(),
      pageSize: params.pageSize.toString(),
    },
    { placeholderData: keepPreviousData }
  );

  const technologyUsage =
    (technologyUsageQuery.data as GetTechnologyUsageResult | undefined)?.data ??
    [];
  const scannedHostsResponse = scannedHostsQuery.data as
    | GetScannedHostsResult
    | undefined;
  const scannedHosts = scannedHostsResponse?.data ?? [];

  const columns: DataTableColumnDef<ScannedHostSummary>[] = [
    {
      accessorKey: 'host',
      header: () => tableHeaders.host,
      cell: ({ row }) => (
        <div>
          <span className="font-medium text-text">{row.original.host}</span>
          {row.original.title && (
            <p
              className="max-w-60 truncate text-xs text-neutral"
              title={row.original.title}
            >
              {row.original.title}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'technologies',
      header: () => tableHeaders.technologies,
      cell: ({ row }) => (
        <TechnologyTags
          technologies={row.original.technologies}
          className="w-max max-w-xs"
        />
      ),
    },
    {
      accessorKey: 'routingStrategy',
      header: () => tableHeaders.routing,
      cell: ({ row }) => (
        <span className="font-mono text-xs">
          {row.original.routingStrategy ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'locales',
      header: () => tableHeaders.locales,
      cell: ({ row }) => {
        const locales = row.original.locales?.join(', ');

        return (
          <span
            className="block max-w-40 truncate font-mono text-xs"
            title={locales}
          >
            {locales || '—'}
          </span>
        );
      },
    },
    {
      accessorKey: 'lastScore',
      header: () => tableHeaders.score,
      cell: ({ row }) => (
        <span className="font-semibold text-text tabular-nums">
          {row.original.lastScore}
        </span>
      ),
    },
    {
      accessorKey: 'scanCount',
      header: () => tableHeaders.scanCount,
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.scanCount}</span>
      ),
    },
    {
      accessorKey: 'lastScannedAt',
      header: () => tableHeaders.scannedAt,
      cell: ({ row }) => (
        <span className="text-neutral">
          {formatDate(row.original.lastScannedAt, 'short')}
        </span>
      ),
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: scannedHosts,
    columns,
    state: { columnVisibility },
    getRowId: (row) => row.id,
  });

  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-4 md:px-10">
      <FilterPills
        options={CATEGORY_FILTERS.map((value) => ({
          value,
          label: categories[value],
        }))}
        selected={categoryFilter}
        onSelect={(selectedCategory) =>
          setParams({ category: selectedCategory, technologyId: '', page: 1 })
        }
      />

      <section className="flex shrink-0 flex-col gap-3">
        <div>
          <h2 className="text-lg font-semibold">{usageTitle}</h2>
          <p className="text-sm text-neutral">{usageDescription}</p>
        </div>

        {technologyUsageQuery.isError ? (
          <PageError size="sm" onRetry={() => technologyUsageQuery.refetch()} />
        ) : technologyUsage.length === 0 && !technologyUsageQuery.isPending ? (
          <EmptyState size="sm" glyph="chartBar" title={noData} />
        ) : (
          <TechnologyUsageList
            technologies={technologyUsage}
            isPending={technologyUsageQuery.isPending}
            selectedId={technologyId}
            onSelect={(selectedTechnologyId) =>
              setParams({ technologyId: selectedTechnologyId ?? '', page: 1 })
            }
          />
        )}
      </section>

      <section className="flex flex-1 flex-col gap-3">
        <h2 className="text-lg font-semibold">{hostsTitle}</h2>
        <ListToolbar
          hasSideMargins={false}
          search={{
            placeholder: searchPlaceholder.value,
            value: params.search ?? '',
            onChange: (event) =>
              setParams({ search: event.target.value, page: 1 }),
          }}
          tools={
            <>
              <TableColumnsMenu
                tableId={TABLE_ID}
                labels={{
                  host: tableHeaders.host,
                  technologies: tableHeaders.technologies,
                  routingStrategy: tableHeaders.routing,
                  locales: tableHeaders.locales,
                  lastScore: tableHeaders.score,
                  scanCount: tableHeaders.scanCount,
                  lastScannedAt: tableHeaders.scannedAt,
                }}
                requiredColumnId="host"
              />
              {technologyId && (
                <Button
                  label={clearTechnologyFilter.value}
                  variant="hoverable"
                  color="text"
                  size="sm"
                  Icon={X}
                  onClick={() => setParams({ technologyId: '', page: 1 })}
                >
                  {technologyUsage.find(({ id }) => id === technologyId)
                    ?.name ?? technologyId}
                </Button>
              )}
            </>
          }
          actions={
            <ExportButton
              fileName={TABLE_ID}
              hasFilters={Object.keys(hostFilters).length > 0}
              getItems={({ isFiltered, ...request }) =>
                fetchAllPages(
                  (page, pageSize) =>
                    auditAPI.getScannedHosts({
                      ...(isFiltered && hostFilters),
                      page: page.toString(),
                      pageSize: pageSize.toString(),
                    }),
                  request
                )
              }
            />
          }
        />

        <AdminDataTable
          tableId={TABLE_ID}
          table={table}
          isPending={scannedHostsQuery.isPending}
          isError={scannedHostsQuery.isError}
          onRetry={() => scannedHostsQuery.refetch()}
          glyph="scan"
          emptyTitle={noData}
          onReset={
            params.search || technologyId
              ? () => setParams({ search: '', technologyId: '', page: 1 })
              : undefined
          }
          onRowClick={(row) => setParam('host', row.original.host)}
        />

        <AdminListPagination
          page={params.page}
          pageSize={params.pageSize}
          totalItems={scannedHostsResponse?.total_items ?? 0}
          totalPages={scannedHostsResponse?.total_pages ?? 1}
          onPageChange={(page) => setParam('page', page)}
          onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        />
      </section>

      <Modal
        isOpen={Boolean(selectedHost)}
        onClose={() => setParam('host', '')}
        title={modalTitle({ host: selectedHost ?? '' }).value}
        size="xl"
        padding="md"
      >
        {selectedHost && <ScannedHostDetail host={selectedHost} />}
      </Modal>
    </div>
  );
};
