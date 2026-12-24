import { Button } from '@intlayer/design-system/button';
import { EnlargeButton, Expandable } from '@intlayer/design-system/modal';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useMemo, useState } from 'react';
import { type IntlayerNode, useIntlayer } from 'react-intlayer';
import { isIntlayerLib } from '~/components/I18nBenchmark/constants';
import type { NamedSeries } from '~/utils/monthlySeries';
import {
  buildChartData,
  getPresetRange,
  getValueDomain,
  type MonthRange,
  readLine,
  sortByReading,
} from './historyData';
import { HistoryLegend } from './HistoryLegend';
import { HistoryLegendPanel } from './HistoryLegendPanel';
import { HistoryPlot } from './HistoryPlot';
import { HistoryTimeline } from './HistoryTimeline';
import { getSeriesColors } from './seriesColors';
import { useHistoryFormat } from './useHistoryFormat';
import { YearlyTable } from './YearlyTable';

export type HistoryEntry = NamedSeries & {
  /** Displayed name. */
  label: string;
  /** Library id giving the color and the logo. */
  libraryId: string;
};

type HistoryChartProps = {
  entries: HistoryEntry[];
  /** The values are running totals (commits), not monthly ones (downloads). */
  isCumulative?: boolean;
  /** Months shown first, one of {@link PRESET_YEARS}. */
  initialYears: PresetYears;
  /** What a value counts, next to the date. */
  unit: ReactNode;
  /** Same per month: lets the reader switch a cumulative chart to it. */
  monthlyUnit?: ReactNode;
  /** What the aligned lines start from, e.g. `after the first commit`. */
  alignedOrigin?: ReactNode;
  tableCaption: ReactNode;
  /** Names the chart once enlarged. */
  title: IntlayerNode<string>;
  source: ReactNode;
};

const PRESET_YEARS = [1, 3, 5, null] as const;

type PresetYears = (typeof PRESET_YEARS)[number];

const toMonthCount = (years: PresetYears): number | null =>
  years === null ? null : years * 12;

const isSameRange = (rangeA: MonthRange, rangeB: MonthRange): boolean =>
  Math.round(rangeA.start) === rangeB.start &&
  Math.round(rangeA.end) === rangeB.end;

type OptionButtonProps = {
  label: string;
  /** Leave out for a plain action. */
  isActive?: boolean;
  onClick: () => void;
};

const OptionButton: FC<OptionButtonProps> = ({ label, isActive, onClick }) => (
  <Button
    type="button"
    label={label}
    variant={isActive ? 'fade' : 'hoverable'}
    color="text"
    size="sm"
    aria-pressed={isActive}
    onClick={onClick}
  >
    {label}
  </Button>
);

/**
 * History of several libraries. A timeline chooses the period, a cursor reads
 * one month, and each library can be hidden.
 */
export const HistoryChart: FC<HistoryChartProps> = ({
  entries,
  isCumulative = false,
  initialYears,
  unit,
  monthlyUnit,
  alignedOrigin,
  tableCaption,
  title,
  source,
}) => {
  const {
    allPeriods,
    logarithmicScale,
    alignStarts,
    perMonth,
    showAll,
    period: periodLabel,
    periodStart,
    periodEnd,
    monthRead,
    library,
    libraryListWidth,
    unavailable,
  } = useIntlayer('repository-comparison');
  const { formatMonth, formatDuration, formatNumber, formatCompact } =
    useHistoryFormat();

  const [isLogarithmic, setIsLogarithmic] = useState(false);
  const [isAligned, setIsAligned] = useState(false);
  const [isPerMonth, setIsPerMonth] = useState(false);
  const [hiddenNames, setHiddenNames] = useState<ReadonlySet<string>>(
    new Set()
  );
  const [focusedName, setFocusedName] = useState<string | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  /** Off while the pointer drives the chart, which must follow it closely. */
  const [isAnimated, setIsAnimated] = useState(false);
  /** `null` follows the initial preset. */
  const [selectedRange, setSelectedRange] = useState<MonthRange | null>(null);

  const { firstMonthIndex, length, lines } = useMemo(
    () => buildChartData(entries, { isAligned, isPerMonth }),
    [entries, isAligned, isPerMonth]
  );
  const visibleLines = useMemo(() => {
    const colors = getSeriesColors(entries.map(({ libraryId }) => libraryId));

    return (
      lines
        .map((line, index) => ({
          ...line,
          color: colors[index],
          isHighlighted: isIntlayerLib(entries[index].libraryId),
        }))
        .filter(({ name }) => !hiddenNames.has(name))
        // Drawn last, Intlayer stays above the lines it crosses
        .sort(
          (lineA, lineB) =>
            Number(lineA.isHighlighted) - Number(lineB.isHighlighted)
        )
    );
  }, [entries, lines, hiddenNames]);

  const range =
    selectedRange ?? getPresetRange(length, toMonthCount(initialYears));
  const position = cursor ?? Math.floor(range.end);
  const selectedPreset = PRESET_YEARS.find((years) =>
    isSameRange(range, getPresetRange(length, toMonthCount(years)))
  );

  const getPositionLabel = (month: number): string =>
    firstMonthIndex === null
      ? formatDuration(month)
      : formatMonth(firstMonthIndex + month, 'long');

  const colors = getSeriesColors(entries.map(({ libraryId }) => libraryId));
  const legendEntries = sortByReading(
    entries.map(({ name, label, libraryId, series }, index) => ({
      name,
      label,
      libraryId,
      color: colors[index],
      isVisible: !hiddenNames.has(name),
      isAvailable: series !== null,
      ...readLine(lines[index], position, {
        keepsLastValue: isAligned && !isPerMonth,
      }),
    }))
  );

  const updateRange = (nextRange: MonthRange | null, animates: boolean) => {
    setIsAnimated(animates);
    setCursor(null);
    setSelectedRange(nextRange);
  };

  const toggleLibrary = (name: string) => {
    setIsAnimated(true);
    setFocusedName(null);
    setHiddenNames((previousNames) => {
      const nextNames = new Set(previousNames);
      if (!nextNames.delete(name)) nextNames.add(name);
      return nextNames;
    });
  };

  return (
    <Expandable label={title.value} title={title}>
      {({ isExpanded, expand }) => (
        <div
          className={cn(
            'not-prose @container flex flex-col text-text',
            isExpanded && 'overflow-y-auto px-5 pt-2 pb-4'
          )}
        >
          <div className="flex flex-wrap items-end justify-between gap-x-6 border-b">
            <p className="flex flex-wrap items-baseline gap-x-2 pb-2.5">
              <span className="inline-block text-lg font-medium tracking-tight tabular-nums first-letter:uppercase">
                {getPositionLabel(position)}
              </span>
              <span className="text-sm text-muted-foreground">
                {isAligned && <>{alignedOrigin}, </>}
                {isPerMonth ? monthlyUnit : unit}
              </span>
            </p>
            <div className="-mb-px">
              <TabSelector
                aria-label={periodLabel.value}
                selectedChoice={String(selectedPreset)}
                indicator="underline"
                hoverable
                className="w-fit gap-0"
                tabs={PRESET_YEARS.map((years) => (
                  <button
                    key={String(years)}
                    type="button"
                    onClick={() =>
                      updateRange(
                        getPresetRange(length, toMonthCount(years)),
                        true
                      )
                    }
                    className="cursor-pointer px-3 pt-2 pb-3 text-sm whitespace-nowrap text-muted-foreground transition-colors duration-300 outline-none hover:text-text focus-visible:bg-neutral/10 aria-selected:text-text motion-reduce:transition-none"
                  >
                    {years === null ? allPeriods : formatDuration(years * 12)}
                  </button>
                ))}
              />
            </div>
          </div>

          <div className="flex gap-x-2 pt-4">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <HistoryPlot
                lines={visibleLines}
                range={range}
                domain={getValueDomain(visibleLines, range, isLogarithmic)}
                firstMonthIndex={firstMonthIndex}
                isLogarithmic={isLogarithmic}
                isAnimated={isAnimated}
                focusedName={focusedName}
                position={position}
                hasCursor={cursor !== null}
                onCursorChange={(nextCursor) => {
                  setIsAnimated(false);
                  setCursor(nextCursor);
                }}
                label={monthRead.value}
                positionLabel={getPositionLabel(position)}
                isExpanded={isExpanded}
              />
              {length > 1 && (
                <HistoryTimeline
                  lines={visibleLines}
                  length={length}
                  range={range}
                  isLogarithmic={isLogarithmic}
                  isAnimated={isAnimated}
                  onRangeChange={(nextRange) => updateRange(nextRange, false)}
                  edgeLabels={{
                    start: periodStart.value,
                    end: periodEnd.value,
                  }}
                  getPositionLabel={getPositionLabel}
                />
              )}
            </div>
            <HistoryLegendPanel label={libraryListWidth.value}>
              <HistoryLegend
                entries={legendEntries}
                formatValue={isCumulative ? formatNumber : formatCompact}
                unavailableLabel={unavailable}
                onToggle={toggleLibrary}
                onFocusChange={setFocusedName}
              />
            </HistoryLegendPanel>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 pt-3">
            <div className="-ms-3 flex flex-wrap gap-1">
              {isCumulative ? (
                <>
                  <OptionButton
                    label={alignStarts.value}
                    isActive={isAligned}
                    onClick={() => {
                      // Ages and dates share no range: show everything, or reset
                      updateRange(
                        isAligned
                          ? null
                          : getPresetRange(getLongest(entries), null),
                        false
                      );
                      setIsAligned(!isAligned);
                    }}
                  />
                  {monthlyUnit && (
                    <OptionButton
                      label={perMonth.value}
                      isActive={isPerMonth}
                      onClick={() => {
                        setIsAnimated(false);
                        setIsPerMonth(!isPerMonth);
                      }}
                    />
                  )}
                </>
              ) : (
                <OptionButton
                  label={logarithmicScale.value}
                  isActive={isLogarithmic}
                  onClick={() => {
                    setIsAnimated(false);
                    setIsLogarithmic(!isLogarithmic);
                  }}
                />
              )}
              {hiddenNames.size > 0 && (
                <OptionButton
                  label={showAll.value}
                  onClick={() => {
                    setIsAnimated(true);
                    setHiddenNames(new Set());
                  }}
                />
              )}
            </div>
            <div className="flex items-center gap-1">
              <p className="text-xs text-muted-foreground">{source}</p>
              <EnlargeButton
                color="text"
                isHidden={isExpanded}
                onClick={expand}
              />
            </div>
          </div>

          <YearlyTable
            histories={entries}
            isCumulative={isCumulative}
            caption={tableCaption}
            libraryLabel={library}
          />
        </div>
      )}
    </Expandable>
  );
};

/** Months of the longest history. */
const getLongest = (entries: HistoryEntry[]): number =>
  Math.max(0, ...entries.map(({ series }) => series?.values.length ?? 0));
