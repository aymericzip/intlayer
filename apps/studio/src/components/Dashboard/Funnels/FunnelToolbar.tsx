import type { FunnelAPI } from '@intlayer/backend-contract/analytics';
import { Button } from '@intlayer/design-system/button';
import { Plus } from '@intlayer/design-system/icons';
import { SearchInput } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  FilterChoiceList,
  toggleFilterValue,
} from '#components/Filters/FilterChoiceList';
import { FilterMenu } from '#components/Filters/FilterMenu';
import { FilterSection } from '#components/Filters/FilterSection';
import { ViewModeToggle } from '#components/ViewMode/ViewModeToggle';
import type { ViewMode } from '#hooks/useViewMode';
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
  viewMode: ViewMode;
  onViewModeChange: (viewMode: ViewMode) => void;
  /** Whether a new funnel is already open. */
  isCreating: boolean;
  onCreate: () => void;
};

/** Search, filters, view and creation, laid out like the toolbar of the tables. */
export const FunnelToolbar: FC<FunnelToolbarProps> = ({
  funnels,
  search,
  onSearchChange,
  filters,
  onFiltersChange,
  viewMode,
  onViewModeChange,
  isCreating,
  onCreate,
}) => {
  const content = useIntlayer('analytics-funnels');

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
    <div className="flex items-center justify-between gap-4 max-lg:flex-wrap max-lg:gap-y-3">
      <div className="flex flex-1 items-center gap-4 max-lg:contents">
        <div className="w-full max-w-md max-lg:max-w-none">
          <SearchInput
            name="funnels"
            aria-label={content.searchFunnels.value}
            placeholder={content.searchFunnels.value}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <FilterMenu
            appliedCount={countFunnelFilters(filters)}
            onClear={() => onFiltersChange(EMPTY_FUNNEL_FILTERS)}
          >
            <FilterSection title={content.signalsGroup}>
              {renderFilter('signals', getUsedTargets(funnels, 'goal'))}
            </FilterSection>
            <FilterSection title={content.pagesGroup}>
              {renderFilter('pages', getUsedTargets(funnels, 'page'))}
            </FilterSection>
          </FilterMenu>
        </div>
      </div>
      <div className="flex items-center gap-2 max-lg:ms-auto">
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
      </div>
    </div>
  );
};
