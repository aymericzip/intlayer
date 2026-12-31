import type {
  FunnelAPI,
  VisitorFilter,
} from '@intlayer/backend-contract/analytics';
import { Button } from '@intlayer/design-system/button';
import { Plus } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Filters/FilterChoiceList';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { FilterSection } from '#components/Filters/FilterSection';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import type { ViewMode } from '#hooks/useViewMode';
import { VisitorFilterSections } from '../VisitorFilter/VisitorFilterMenu';
import { countVisitorFilters } from '../VisitorFilter/visitorFilterUtils';
import {
  countFunnelFilters,
  EMPTY_FUNNEL_FILTERS,
  type FunnelFilters,
  getUsedTargets,
} from './funnelFilters';

type FunnelToolbarProps = {
  /** Every funnel, whose pages and signals are offered as filters. */
  funnels: FunnelAPI[];
  search: string;
  onSearchChange: (search: string) => void;
  filters: FunnelFilters;
  onFiltersChange: (filters: FunnelFilters) => void;
  /** Visits counted by the reports, everyone but the team by default. */
  visitors: VisitorFilter | undefined;
  onVisitorsChange: (visitors: VisitorFilter | undefined) => void;
  rangeSelector: ReactNode;
  /** Export and import of the funnels. */
  transferButtons: ReactNode;
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
  /** Whether a new funnel is already open. */
  isCreating: boolean;
  onCreate: () => void;
};

/**
 * Search, filters, range, view and creation. Without a saved funnel, only the
 * visitors and the range remain.
 */
export const FunnelToolbar: FC<FunnelToolbarProps> = ({
  funnels,
  search,
  onSearchChange,
  filters,
  onFiltersChange,
  visitors,
  onVisitorsChange,
  rangeSelector,
  transferButtons,
  viewMode,
  onViewModeChange,
  isCreating,
  onCreate,
}) => {
  const content = useIntlayer('analytics-funnels');
  const hasFunnels = funnels.length > 0;

  const renderFilter = (key: keyof FunnelFilters, values: string[]) => (
    <FilterChoiceList
      name={`funnel-filter-${key}`}
      choices={values.map((value) => ({
        value,
        label: (
          <bdi dir="ltr" className="font-mono">
            {value}
          </bdi>
        ),
      }))}
      selected={filters[key]}
      onToggle={(value) =>
        onFiltersChange({
          ...filters,
          [key]: toggleFilterValue(filters[key], value),
        })
      }
      emptyMessage={content.noFilterValue}
    />
  );

  return (
    <ListToolbar
      hasSideMargins={false}
      search={
        hasFunnels
          ? {
              name: 'funnels',
              placeholder: content.searchFunnels.value,
              value: search,
              onChange: (event) => onSearchChange(event.target.value),
            }
          : undefined
      }
      actions={
        <>
          {rangeSelector}
          {transferButtons}
          {hasFunnels && (
            <>
              <ViewModeToggle value={viewMode} onChange={onViewModeChange} />
              <PopoverHint hint={content.createFunnel.value} xAlign="end">
                <Button
                  Icon={Plus}
                  isExpanding
                  color="text"
                  label={content.createFunnel.value}
                  disabled={isCreating}
                  onClick={onCreate}
                >
                  {content.create}
                </Button>
              </PopoverHint>
            </>
          )}
        </>
      }
      tools={
        <FilterMenu
          appliedCount={
            countFunnelFilters(filters) + countVisitorFilters(visitors)
          }
          onClear={() => {
            onFiltersChange(EMPTY_FUNNEL_FILTERS);
            onVisitorsChange(undefined);
          }}
        >
          {hasFunnels && (
            <>
              <FilterSection title={content.signalsGroup}>
                {renderFilter('signals', getUsedTargets(funnels, 'goal'))}
              </FilterSection>
              <FilterSection title={content.pagesGroup}>
                {renderFilter('pages', getUsedTargets(funnels, 'page'))}
              </FilterSection>
            </>
          )}
          <VisitorFilterSections
            filter={visitors}
            onFilterChange={onVisitorsChange}
          />
        </FilterMenu>
      }
    />
  );
};
