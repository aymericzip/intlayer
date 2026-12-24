import { cn } from '@intlayer/design-system/utils';
import type { FC, KeyboardEvent, PointerEvent } from 'react';
import {
  clamp,
  getMonthTicks,
  getValueTicks,
  type MonthRange,
  scaleValue,
  toPercent,
  type ValueDomain,
} from './historyData';
import { type DrawnLine, HistoryLines } from './HistoryLines';
import { useHistoryFormat } from './useHistoryFormat';

type HistoryPlotProps = {
  /** Visible lines, in drawing order. */
  lines: DrawnLine[];
  range: MonthRange;
  domain: ValueDomain;
  firstMonthIndex: number | null;
  isLogarithmic: boolean;
  isAnimated: boolean;
  focusedName: string | null;
  /** Month being read, the last one of the range without cursor. */
  position: number;
  hasCursor: boolean;
  onCursorChange: (position: number | null) => void;
  /** Accessible name. */
  label: string;
  /** Reading position, for screen readers. */
  positionLabel: string;
  isExpanded: boolean;
};

/** The zoomed lines, with a cursor reading them at one month. */
export const HistoryPlot: FC<HistoryPlotProps> = ({
  lines,
  range,
  domain,
  firstMonthIndex,
  isLogarithmic,
  isAnimated,
  focusedName,
  position,
  hasCursor,
  onCursorChange,
  label,
  positionLabel,
  isExpanded,
}) => {
  const { formatMonth, formatDuration, formatCompact } = useHistoryFormat();
  const firstPosition = Math.ceil(range.start);
  const lastPosition = Math.floor(range.end);
  const { step, positions } = getMonthTicks(range, firstMonthIndex);

  const getLeft = (month: number): string =>
    `${toPercent(month, range.start, range.end)}%`;
  const getBottom = (value: number): string =>
    `${toPercent(scaleValue(value, isLogarithmic), domain.minimum, domain.maximum)}%`;

  const getTickLabel = (month: number): string => {
    if (firstMonthIndex === null) return formatDuration(month);

    return step < 12
      ? formatMonth(firstMonthIndex + month, 'short')
      : String((firstMonthIndex + month) / 12);
  };

  const readPointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const month =
      range.start +
      ((event.clientX - left) / width) * (range.end - range.start);

    onCursorChange(clamp(Math.round(month), firstPosition, lastPosition));
  };

  const readKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (offset === undefined) return;

    event.preventDefault();
    onCursorChange(clamp(position + offset, firstPosition, lastPosition));
  };

  const valueTicks = getValueTicks(domain, isLogarithmic).map((tick) => ({
    tick,
    tickLabel: formatCompact(tick),
  }));
  const longestLabelLength = Math.max(
    0,
    ...valueTicks.map(({ tickLabel }) => tickLabel.length)
  );

  return (
    <div
      dir="ltr"
      className={cn(
        '@container pe-2 pt-2 pb-6 text-xs text-muted-foreground tabular-nums',
        isExpanded ? 'h-[55vh]' : 'h-60'
      )}
      style={{
        paddingInlineStart: `max(2.75rem, ${longestLabelLength}ch + 0.5rem)`,
      }}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={firstPosition}
        aria-valuemax={lastPosition}
        aria-valuenow={position}
        aria-valuetext={positionLabel}
        onPointerMove={readPointer}
        onPointerDown={readPointer}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') onCursorChange(null);
        }}
        onKeyDown={readKey}
        onBlur={() => onCursorChange(null)}
        className="relative size-full cursor-crosshair touch-pan-y rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-text/50"
      >
        {valueTicks.map(({ tick, tickLabel }) => (
          <div
            key={tick}
            aria-hidden="true"
            className="absolute inset-x-0 border-t border-border"
            style={{ bottom: getBottom(tick) }}
          >
            <span className="absolute end-full -translate-y-1/2 pe-2 whitespace-nowrap">
              {tickLabel}
            </span>
          </div>
        ))}
        {positions.map((month, index) => (
          <span
            key={month}
            aria-hidden="true"
            className={cn(
              'absolute top-full -translate-x-1/2 pt-1.5 whitespace-nowrap',
              index % 2 === 1 && '@max-[12rem]:hidden'
            )}
            style={{ left: getLeft(month) }}
          >
            {getTickLabel(month)}
          </span>
        ))}
        {hasCursor && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 border-s border-dashed border-text/50"
            style={{ left: getLeft(position) }}
          />
        )}
        <div className="absolute inset-0 overflow-x-clip">
          <HistoryLines
            lines={lines}
            range={range}
            domain={domain}
            isLogarithmic={isLogarithmic}
            isAnimated={isAnimated}
            focusedName={focusedName}
          />
        </div>
        {lines.map(({ name, color, values }) => {
          const value = values[position] ?? null;

          return (
            value !== null && (
              <span
                key={name}
                aria-hidden="true"
                className={cn(
                  'absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-background',
                  isAnimated &&
                    'transition-[left,bottom] duration-300 ease-out motion-reduce:transition-none',
                  focusedName !== null && focusedName !== name && 'opacity-20'
                )}
                style={{
                  left: getLeft(position),
                  bottom: getBottom(value),
                  backgroundColor: color,
                }}
              />
            )
          );
        })}
      </div>
    </div>
  );
};
