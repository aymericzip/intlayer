import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { MorphingArea } from './MorphingArea';
import {
  getTrafficSeries,
  TRAFFIC_RANGE_DEFINITIONS,
  TRAFFIC_RANGES,
  type TrafficRange,
} from './sampleTraffic';
import { useChartCursor } from './useChartCursor';

/** Page views over time, laid on the page from edge to edge. */
export const TrafficChart: FC = () => {
  const { views, rangeLabel, chartLabel } = useIntlayer('analytics-hero');
  const { sampleData } = useIntlayer('analytics-landing');
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const [range, setRange] = useState<TrafficRange>('30d');
  const { bucket } = TRAFFIC_RANGE_DEFINITIONS[range];
  const series = useMemo(() => getTrafficSeries(range), [range]);
  const ratios = useMemo(() => {
    // Leaves some air above the peak
    const highest = Math.max(...series) * 1.08;
    return series.map((value) => value / highest);
  }, [series]);

  const relativeTime = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const getBucketName = (index: number): string => {
    const age = (index - (series.length - 1)) * bucket.size;
    return relativeTime.format(age === 0 ? 0 : age, bucket.unit);
  };

  const { cursorIndex, resetCursor, cursorProps } = useChartCursor({
    pointCount: series.length,
    layout: 'edges',
    label: chartLabel.value,
    getValueText: (index) =>
      `${formatNumber(series[index])} ${views.value}, ${getBucketName(index)}`,
  });

  const total = series.reduce((sum, value) => sum + value, 0);
  const cursorRatio =
    cursorIndex === null ? 0 : cursorIndex / (series.length - 1);

  const formatDuration = (
    {
      value,
      unit,
    }: (typeof TRAFFIC_RANGE_DEFINITIONS)[TrafficRange]['duration'],
    unitDisplay: 'narrow' | 'long'
  ): string => formatNumber(value, { style: 'unit', unit, unitDisplay });

  const rangeChoices: SwitchSelectorChoices<TrafficRange> = TRAFFIC_RANGES.map(
    (option) => {
      const { duration } = TRAFFIC_RANGE_DEFINITIONS[option];

      return {
        value: option,
        content: formatDuration(duration, 'narrow'),
        'aria-label': formatDuration(duration, 'long'),
      };
    }
  );

  return (
    <figure className="w-full">
      <figcaption className="flex flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-end md:justify-between md:px-12">
        <div className="flex flex-col gap-1">
          <span className="text-5xl leading-none font-medium text-foreground md:text-7xl">
            <AnimatedNumber
              value={cursorIndex === null ? total : series[cursorIndex]}
            />
          </span>
          <span className="text-base text-muted-foreground">
            {views}
            {' · '}
            {cursorIndex === null
              ? formatDuration(
                  TRAFFIC_RANGE_DEFINITIONS[range].duration,
                  'long'
                )
              : getBucketName(cursorIndex)}
          </span>
        </div>
        <div className="-mx-4 max-w-[100vw] overflow-x-auto px-4 md:mx-0 md:px-0">
          <SwitchSelector
            choices={rangeChoices}
            value={range}
            onChange={(nextRange) => {
              setRange(nextRange);
              resetCursor();
            }}
            size="sm"
            className="w-max bg-background"
            aria-label={rangeLabel.value}
          />
        </div>
      </figcaption>

      <div
        dir="ltr"
        {...cursorProps}
        onPointerLeave={resetCursor}
        onBlur={resetCursor}
        className="relative mt-8 h-56 cursor-crosshair outline-none focus-visible:ring-2 focus-visible:ring-text/40 focus-visible:ring-inset md:h-80"
      >
        <MorphingArea ratios={ratios} />
        {cursorIndex !== null && (
          <>
            <span
              className="pointer-events-none absolute inset-y-0 w-px bg-text/40"
              style={{ left: `${cursorRatio * 100}%` }}
            />
            <span
              className="pointer-events-none absolute size-3 -translate-1/2 rounded-full border-2 border-background bg-text"
              style={{
                left: `${cursorRatio * 100}%`,
                top: `${(1 - ratios[cursorIndex]) * 100}%`,
              }}
            />
          </>
        )}
      </div>
      <div
        dir="ltr"
        className="flex justify-between border-t border-text/15 bg-background px-4 py-3 text-xs text-muted-foreground sm:px-6 md:px-12"
      >
        <span dir="auto">{getBucketName(0)}</span>
        <span>{sampleData}</span>
        <span dir="auto">{getBucketName(series.length - 1)}</span>
      </div>
    </figure>
  );
};
