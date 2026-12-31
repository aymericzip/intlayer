import type {
  FunnelAPI,
  FunnelRange,
  FunnelTargetOption,
} from '@intlayer/backend-contract/analytics';
import {
  useAnalyticsAPI,
  useGetFunnels,
  useGetFunnelTargets,
  useSession,
} from '@intlayer/design-system/api';
import {
  applyColumnOrder,
  reorderColumns,
  usePersistedStore,
} from '@intlayer/design-system/hooks';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { ImportButton } from '#components/DataTransfer/ImportButton';
import { NoResults } from '#components/EmptyState/NoResults';
import { getGoalSnippet } from '#components/Experiments/utils/experimentUtils';
import { Skeleton } from '#components/Skeleton';
import { useViewMode } from '#hooks/useViewMode';
import { AnalyticsEmptyState } from '../AnalyticsEmptyState';
import { useVisitorFilter } from '../VisitorFilter/useVisitorFilter';
import {
  countFunnelFilters,
  EMPTY_FUNNEL_FILTERS,
  type FunnelFilters,
  filterFunnels,
} from './funnelFilters';
import { FunnelItem } from './FunnelItem';
import { FunnelToolbar } from './FunnelToolbar';
import { importFunnels, parseFunnel, toPortableFunnel } from './funnelTransfer';
import { useGridReorder } from './useGridReorder';

const FUNNEL_RANGES: FunnelRange[] = ['7d', '30d', '90d'];

/**
 * Funnels section of the Analytics page: every saved funnel, searched and
 * filtered, one by one or as a grid of cards the user arranges.
 */
export const Funnels: FC = () => {
  const content = useIntlayer('analytics-funnels');
  const goalsContent = useIntlayer('tracked-goals');
  const audienceContent = useIntlayer('dashboard-audience');
  const [range, setRange] = useState<FunnelRange>('30d');
  const [visitors, setVisitors] = useVisitorFilter();
  const [isCreating, setIsCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<FunnelFilters>(EMPTY_FUNNEL_FILTERS);
  const [viewMode, setViewMode] = useViewMode(
    'intlayer:view-mode:funnels',
    'grid'
  );
  const { session } = useSession();
  const analyticsAPI = useAnalyticsAPI();
  const canWrite = session?.permissions?.includes('analytics:write') ?? false;
  const [savedOrder, setSavedOrder] = usePersistedStore<string[]>(
    `intlayer:funnels:order:${session?.project?.id}`,
    []
  );

  const { data: funnelsData, isLoading: isLoadingFunnels } = useGetFunnels();
  const { data: targetsData, isLoading: isLoadingTargets } =
    useGetFunnelTargets(range);
  const funnels = (funnelsData?.data ?? []) as FunnelAPI[];
  const funnelsById = new Map(funnels.map((funnel) => [funnel.id, funnel]));
  const orderedIds = applyColumnOrder(
    funnels.map(({ id }) => id),
    // The storage can hold anything
    Array.isArray(savedOrder) ? savedOrder : []
  );
  const orderedFunnels = orderedIds.flatMap((id) => funnelsById.get(id) ?? []);
  const matchingIds = filterFunnels(orderedFunnels, search, filters).map(
    ({ id }) => id
  );
  const isGrid = viewMode === 'grid';
  // The funnels left out by the filters keep their place
  const { gridRef, getItemProps, getHandleProps } = useGridReorder(
    matchingIds,
    (nextIds) => setSavedOrder(reorderColumns(orderedIds, nextIds))
  );
  const options = (targetsData?.data ?? []) as FunnelTargetOption[];
  const hasFunnels = funnels.length > 0;

  const rangeLabels: Record<FunnelRange, string> = {
    '7d': audienceContent.rangeLast7Days.value,
    '30d': audienceContent.rangeLast30Days.value,
    '90d': audienceContent.rangeLast90Days.value,
  };
  const rangeChoices: SwitchSelectorChoices<FunnelRange> = FUNNEL_RANGES.map(
    (option) => ({
      content: <span className="whitespace-nowrap">{rangeLabels[option]}</span>,
      value: option,
    })
  );

  if (isLoadingFunnels || (isLoadingTargets && funnels.length === 0)) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (funnels.length === 0 && options.length === 0) {
    return (
      <AnalyticsEmptyState
        glyph="layers"
        title={goalsContent.emptyTitle}
        description={goalsContent.emptyDescription}
        code={getGoalSnippet('signup')}
        lang="typescript"
      />
    );
  }

  return (
    <>
      <FunnelToolbar
        funnels={funnels}
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onFiltersChange={setFilters}
        visitors={visitors}
        onVisitorsChange={setVisitors}
        rangeSelector={
          <SwitchSelector
            choices={rangeChoices}
            value={range}
            onChange={setRange}
            shape="squircle"
            size="sm"
          />
        }
        transferButtons={
          <>
            {hasFunnels && (
              <ExportButton
                fileName="funnels"
                hasFilters={
                  Boolean(search.trim()) || countFunnelFilters(filters) > 0
                }
                formatItem={toPortableFunnel}
                getItems={({ isFiltered }) =>
                  isFiltered
                    ? orderedFunnels.filter(({ id }) =>
                        matchingIds.includes(id)
                      )
                    : orderedFunnels
                }
              />
            )}
            {canWrite && (
              <ImportButton
                parseItem={parseFunnel}
                importItems={(importedFunnels) =>
                  importFunnels(importedFunnels, funnels, analyticsAPI)
                }
                invalidateQueries={[['analytics', 'funnels']]}
              />
            )}
          </>
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isCreating={isCreating}
        onCreate={() => setIsCreating(true)}
      />

      {(isCreating || !hasFunnels) && (
        <FunnelItem
          range={range}
          visitors={visitors}
          options={options}
          isLoadingOptions={isLoadingTargets}
          isBreakdownOpen
          onClose={hasFunnels ? () => setIsCreating(false) : undefined}
        />
      )}

      {hasFunnels && matchingIds.length === 0 && (
        <NoResults
          title={content.noFunnelFound}
          onReset={() => {
            setSearch('');
            setFilters(EMPTY_FUNNEL_FILTERS);
          }}
        />
      )}

      {hasFunnels && (
        <div
          ref={gridRef}
          hidden={matchingIds.length === 0}
          className={cn(
            'relative',
            isGrid
              ? 'grid grid-cols-1 gap-6 lg:grid-cols-2'
              : 'flex flex-col gap-12 border-t border-neutral/20 pt-10'
          )}
        >
          {orderedFunnels.map((funnel) => (
            <FunnelItem
              key={funnel.id}
              savedFunnel={funnel}
              range={range}
              visitors={visitors}
              options={options}
              isLoadingOptions={isLoadingTargets}
              isBreakdownOpen={funnels.length === 1}
              isCard={isGrid}
              isHidden={!matchingIds.includes(funnel.id)}
              itemProps={getItemProps(funnel.id)}
              handleProps={getHandleProps(funnel.id)}
            />
          ))}
        </div>
      )}
    </>
  );
};
