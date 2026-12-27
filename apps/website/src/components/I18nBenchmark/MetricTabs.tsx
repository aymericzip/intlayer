import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import type { MetricDefinition, MetricId } from './benchmarkMetrics';

export type MetricTab = {
  metric: MetricDefinition;
  label: string;
  /** Score of Intlayer, `null` when it was not measured. */
  score: number | null;
};

type MetricTabsProps = {
  tabs: MetricTab[];
  selectedMetricId: MetricId;
  onSelect: (metricId: MetricId) => void;
  formatNumber: (value: number) => string;
  /** Accessible name of the tab list. */
  label: string;
  isLarge?: boolean;
};

/** The scores of Intlayer; picking one charts the metric for every library. */
export const MetricTabs: FC<MetricTabsProps> = ({
  tabs,
  selectedMetricId,
  onSelect,
  formatNumber,
  label,
  isLarge = false,
}) => (
  <ScrollFade orientation="horizontal">
    <TabSelector
      aria-label={label}
      selectedChoice={selectedMetricId}
      indicator="underline"
      hoverable
      className={cn(
        'grid grid-cols-8 items-stretch gap-0 border-b',
        isLarge ? 'min-w-220' : 'min-w-172'
      )}
      tabs={tabs.map(({ metric, label: metricLabel, score }) => (
        <button
          key={metric.id}
          type="button"
          onClick={() => onSelect(metric.id)}
          className={cn(
            'flex cursor-pointer flex-col justify-end gap-1 pe-2 pt-1 pb-3 text-start text-muted-foreground transition-colors duration-300 outline-none hover:text-text focus-visible:bg-neutral/10 aria-selected:text-text motion-reduce:transition-none',
            isLarge ? 'text-sm' : 'text-xs'
          )}
        >
          <span className="leading-tight">{metricLabel}</span>
          <span
            dir="ltr"
            className={cn(
              'w-fit font-medium tracking-tight whitespace-nowrap tabular-nums',
              isLarge ? 'text-2xl' : 'text-lg'
            )}
          >
            {score === null ? (
              '–'
            ) : (
              <AnimatedNumber value={score} format={formatNumber} />
            )}
            {score !== null && (
              <span className="ms-1 text-xs font-normal tracking-normal">
                {metric.unit}
              </span>
            )}
          </span>
        </button>
      ))}
    />
  </ScrollFade>
);
