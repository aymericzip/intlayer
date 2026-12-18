import type { ExperimentResults } from '@intlayer/backend-contract/experiment';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type PointerEvent, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ArmLabel } from '../ArmLabel';
import { getArmColors } from '../utils/armColors';
import {
  formatArmValue,
  formatRate,
  getAxisMaximum,
} from '../utils/experimentUtils';

/** Grid lines, from the top of the axis to its base. */
const GRID_FRACTIONS = [1, 0.5, 0] as const;

/** Share of the width past which the tooltip opens on the other side. */
const TOOLTIP_FLIP_RATIO = 0.6;

/**
 * Cumulative conversion rate of each arm, one point per day. The exact values
 * of a day show on hover; the table above holds the totals.
 */
export const ResultsChart: FC<{ results: ExperimentResults }> = ({
  results,
}) => {
  const { locale } = useLocale();
  const { results: content } = useIntlayer('experiments-dashboard');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { arms, daily } = results;

  if (daily.length === 0) return null;

  const colors = getArmColors(arms);
  const series = arms.map((arm) => {
    const armKey = formatArmValue(arm.value);
    let exposed = 0;
    let conversions = 0;

    return daily.map((point) => {
      exposed += point.arms[armKey]?.exposed ?? 0;
      conversions += point.arms[armKey]?.conversions ?? 0;

      return exposed === 0 ? 0 : conversions / exposed;
    });
  });
  const axisMaximum = getAxisMaximum(Math.max(...series.flat()));
  const lastIndex = daily.length - 1;

  // Positions in percent of the plot, shared by the lines and the HTML marks
  const getLeft = (index: number) =>
    lastIndex === 0 ? 50 : (index / lastIndex) * 100;
  const getTop = (rate: number) => 100 - (rate / axisMaximum) * 100;

  // Days are UTC dates: the local time zone would shift them by one
  const formatDay = (date: string | undefined) =>
    date
      ? new Intl.DateTimeFormat(locale, {
          month: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        }).format(new Date(date))
      : '';

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / Math.max(1, bounds.width);

    setHoveredIndex(
      Math.min(lastIndex, Math.max(0, Math.round(ratio * lastIndex)))
    );
  };

  const markedIndex = hoveredIndex ?? lastIndex;

  return (
    <figure className="flex flex-col gap-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <span className="font-medium">{content.chartTitle}</span>
        <ul className="flex flex-wrap gap-4 text-text/80">
          {arms.map((arm, index) => (
            <li key={formatArmValue(arm.value)}>
              <ArmLabel arm={arm} color={colors[index]} isCompact />
            </li>
          ))}
        </ul>
      </figcaption>

      <div dir="ltr" className="flex gap-3 text-xs text-neutral tabular-nums">
        <div className="flex h-56 flex-col justify-between text-end leading-none">
          {GRID_FRACTIONS.map((fraction) => (
            <span key={fraction} className="-my-1.5">
              {formatRate(axisMaximum * fraction, locale)}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div
            className="relative h-56"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoveredIndex(null)}
          >
            {GRID_FRACTIONS.map((fraction) => (
              <span
                key={fraction}
                aria-hidden
                className="absolute inset-x-0 border-t border-neutral/15"
                style={{ top: `${100 - fraction * 100}%` }}
              />
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              role="img"
              aria-label={content.chartTitle.value}
              className="absolute inset-0 size-full overflow-visible"
            >
              {series.map((rates, armIndex) => (
                <polyline
                  key={formatArmValue(arms[armIndex].value)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className={cn(
                    colors[armIndex].line,
                    '[vector-effect:non-scaling-stroke]'
                  )}
                  points={rates
                    .map((rate, index) => `${getLeft(index)},${getTop(rate)}`)
                    .join(' ')}
                />
              ))}
            </svg>
            {hoveredIndex !== null && (
              <span
                aria-hidden
                className="absolute inset-y-0 border-s border-neutral/50"
                style={{ left: `${getLeft(hoveredIndex)}%` }}
              />
            )}
            {series.map((rates, armIndex) => (
              <span
                key={formatArmValue(arms[armIndex].value)}
                aria-hidden
                className={cn(
                  'absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-background',
                  colors[armIndex].dot
                )}
                style={{
                  left: `${getLeft(markedIndex)}%`,
                  top: `${getTop(rates[markedIndex] ?? 0)}%`,
                }}
              />
            ))}
            {hoveredIndex !== null && (
              <div
                className={cn(
                  'pointer-events-none absolute top-0 z-10 flex flex-col gap-2 rounded-xl border border-neutral/20 bg-card p-3 whitespace-nowrap text-text shadow-lg',
                  getLeft(hoveredIndex) / 100 > TOOLTIP_FLIP_RATIO
                    ? '-translate-x-[calc(100%+0.75rem)]'
                    : 'translate-x-3'
                )}
                style={{ left: `${getLeft(hoveredIndex)}%` }}
              >
                <span className="text-neutral">
                  {formatDay(daily[hoveredIndex]?.date)}
                </span>
                {arms.map((arm, armIndex) => (
                  <span
                    key={formatArmValue(arm.value)}
                    className="flex items-center justify-between gap-6"
                  >
                    <ArmLabel arm={arm} color={colors[armIndex]} isCompact />
                    <span className="font-medium">
                      {formatRate(
                        series[armIndex]?.[hoveredIndex] ?? 0,
                        locale
                      )}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex justify-between">
            <span>{formatDay(daily[0]?.date)}</span>
            {lastIndex > 0 && <span>{formatDay(daily[lastIndex]?.date)}</span>}
          </div>
        </div>
      </div>
    </figure>
  );
};
