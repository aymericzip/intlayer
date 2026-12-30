import type {
  FunnelAPI,
  FunnelRange,
  FunnelTargetOption,
} from '@intlayer/backend-contract/analytics';
import {
  useGetFunnels,
  useGetFunnelTargets,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Plus } from '@intlayer/design-system/icons';
import { InsightsSection } from '@intlayer/design-system/studio';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getGoalSnippet } from '#components/Experiments/utils/experimentUtils';
import { Skeleton } from '#components/Skeleton';
import { AnalyticsEmptyState } from '../AnalyticsEmptyState';
import { FunnelItem } from './FunnelItem';

const FUNNEL_RANGES: FunnelRange[] = ['7d', '30d', '90d'];

/** Funnels section of the Analytics page: every saved funnel, one by one. */
export const Funnels: FC = () => {
  const content = useIntlayer('analytics-funnels');
  const goalsContent = useIntlayer('tracked-goals');
  const audienceContent = useIntlayer('dashboard-audience');
  const [range, setRange] = useState<FunnelRange>('30d');
  const [isCreating, setIsCreating] = useState(false);

  const { data: funnelsData, isLoading: isLoadingFunnels } = useGetFunnels();
  const { data: targetsData, isLoading: isLoadingTargets } =
    useGetFunnelTargets(range);
  const funnels = (funnelsData?.data ?? []) as FunnelAPI[];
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
      <InsightsSection
        title={content.title}
        description={content.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasFunnels && !isCreating && (
              <Button
                label={content.newFunnel.value}
                Icon={Plus}
                variant="outline"
                color="text"
                size="sm"
                onClick={() => setIsCreating(true)}
              >
                {content.newFunnel}
              </Button>
            )}
            <SwitchSelector
              choices={rangeChoices}
              value={range}
              onChange={setRange}
              shape="squircle"
              size="sm"
            />
          </div>
        }
      />

      {(isCreating || !hasFunnels) && (
        <FunnelItem
          range={range}
          options={options}
          isLoadingOptions={isLoadingTargets}
          isBreakdownOpen
          onClose={hasFunnels ? () => setIsCreating(false) : undefined}
        />
      )}

      {funnels.map((funnel) => (
        <FunnelItem
          key={funnel.id}
          savedFunnel={funnel}
          range={range}
          options={options}
          isLoadingOptions={isLoadingTargets}
          isBreakdownOpen={funnels.length === 1}
        />
      ))}
    </>
  );
};
