import {
  getLastMonthIndex,
  type MonthlySeries,
  type NamedSeries,
  toMonth,
  toMonthIndex,
} from '~/utils/monthlySeries';

/** One charted line; `null` before the start of the package or repository. */
export type ChartLine = {
  name: string;
  /** One value per month of the chart. */
  values: (number | null)[];
};

export type ChartData = {
  /** Calendar month of the first point, `null` when the starts are aligned. */
  firstMonthIndex: number | null;
  /** Number of months charted. */
  length: number;
  lines: ChartLine[];
};

/** Visible months, as positions in {@link ChartData}. */
export type MonthRange = { start: number; end: number };

/** Lowest and highest scaled value of the vertical axis. */
export type ValueDomain = { minimum: number; maximum: number };

/** Shortest range the handles allow, in months. */
export const MINIMUM_RANGE_MONTHS = 6;

/** Room left above the highest line. */
const HEADROOM_RATIO = 1.06;

export const clamp = (
  value: number,
  minimum: number,
  maximum: number
): number => Math.min(maximum, Math.max(minimum, value));

/** What each month added to a running total. */
export const toMonthlyChanges = (values: number[]): number[] =>
  values.map((value, index) => value - (values[index - 1] ?? 0));

type ChartDataOptions = {
  /** Charts what each month added rather than the running total. */
  isPerMonth?: boolean;
  /** Starts every line at the same point, to compare them at the same age. */
  isAligned?: boolean;
};

/** Places every history on one shared sequence of months. */
export const buildChartData = (
  histories: NamedSeries[],
  { isPerMonth = false, isAligned = false }: ChartDataOptions = {}
): ChartData => {
  const starts = histories.flatMap(({ series }) =>
    series ? [toMonthIndex(series.firstMonth)] : []
  );
  const firstMonthIndex = starts.length > 0 ? Math.min(...starts) : 0;

  const lines = histories.map(({ name, series }): ChartLine => {
    if (!series) return { name, values: [] };

    const offset = isAligned
      ? 0
      : toMonthIndex(series.firstMonth) - firstMonthIndex;

    return {
      name,
      values: [
        ...Array.from({ length: offset }, () => null),
        ...(isPerMonth ? toMonthlyChanges(series.values) : series.values),
      ],
    };
  });

  return {
    firstMonthIndex: isAligned ? null : firstMonthIndex,
    length: Math.max(0, ...lines.map(({ values }) => values.length)),
    lines,
  };
};

/** Range of the last `monthCount` months, or all of them when `null`. */
export const getPresetRange = (
  length: number,
  monthCount: number | null
): MonthRange => {
  const end = Math.max(0, length - 1);

  return {
    start: monthCount === null ? 0 : Math.max(0, end - monthCount),
    end,
  };
};

/** Moves one end of the range, keeping it ordered and long enough. */
export const moveRangeEdge = (
  range: MonthRange,
  edge: keyof MonthRange,
  position: number,
  length: number
): MonthRange =>
  edge === 'start'
    ? {
        ...range,
        start: clamp(
          position,
          0,
          Math.max(0, range.end - MINIMUM_RANGE_MONTHS)
        ),
      }
    : {
        ...range,
        end: clamp(
          position,
          Math.min(length - 1, range.start + MINIMUM_RANGE_MONTHS),
          length - 1
        ),
      };

/** Slides the whole range, stopping at both ends of the history. */
export const shiftRange = (
  { start, end }: MonthRange,
  offset: number,
  length: number
): MonthRange => {
  const boundedOffset = clamp(offset, -start, length - 1 - end);

  return { start: start + boundedOffset, end: end + boundedOffset };
};

/** Vertical position of a value: itself, or its order of magnitude. */
export const scaleValue = (value: number, isLogarithmic: boolean): number =>
  isLogarithmic ? Math.log10(Math.max(1, value)) : value;

/** Vertical axis fitting the lines over the range. */
export const getValueDomain = (
  lines: ChartLine[],
  { start, end }: MonthRange,
  isLogarithmic: boolean
): ValueDomain => {
  const values = lines.flatMap((line) =>
    line.values
      .slice(Math.floor(start), Math.ceil(end) + 1)
      .filter((value): value is number => value !== null)
  );
  const highest = Math.max(1, ...values);

  if (!isLogarithmic) {
    return { minimum: 0, maximum: highest * HEADROOM_RATIO };
  }

  const lowest = Math.min(highest, ...values.filter((value) => value > 0));
  const minimum = Math.floor(Math.log10(lowest));

  return {
    minimum,
    maximum: Math.max(minimum + 1, Math.log10(highest) * 1.02),
  };
};

/** Round values to mark on the vertical axis, about four of them. */
export const getValueTicks = (
  { minimum, maximum }: ValueDomain,
  isLogarithmic: boolean
): number[] => {
  if (isLogarithmic) {
    return Array.from(
      { length: Math.floor(maximum) - minimum + 1 },
      (_, index) => 10 ** (minimum + index)
    );
  }

  const roughStep = maximum / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = Math.max(
    1,
    ([1, 2, 2.5, 5].find((factor) => factor * magnitude >= roughStep) ?? 10) *
      magnitude
  );

  return Array.from(
    { length: Math.floor(maximum / step) + 1 },
    (_, index) => index * step
  );
};

const MONTH_TICK_STEPS = [1, 2, 3, 6, 12, 24, 36, 48, 60];
const MAXIMUM_MONTH_TICKS = 5;

/** Months to mark on the horizontal axis, on whole years when they fit. */
export const getMonthTicks = (
  { start, end }: MonthRange,
  firstMonthIndex: number | null
): { step: number; positions: number[] } => {
  const step =
    MONTH_TICK_STEPS.find(
      (candidate) => (end - start) / candidate <= MAXIMUM_MONTH_TICKS
    ) ?? 120;
  const origin = firstMonthIndex ?? 0;
  const positions: number[] = [];

  for (let position = Math.ceil(start); position <= end; position++) {
    if ((position + origin) % step === 0) positions.push(position);
  }

  return { step, positions };
};

/**
 * Path of a line, one unit per month and per scaled value. It covers the whole
 * history: the chart zooms by transforming it, so CSS can animate the change.
 */
export const getLinePath = (
  { values }: ChartLine,
  isLogarithmic: boolean
): string =>
  values
    .flatMap((value, position) =>
      value === null
        ? []
        : [
            `${position} ${Number(scaleValue(value, isLogarithmic).toPrecision(5))}`,
          ]
    )
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point}`)
    .join('');

/** Percentage of `value` between `minimum` and `maximum`. */
export const toPercent = (
  value: number,
  minimum: number,
  maximum: number
): number =>
  maximum === minimum ? 0 : ((value - minimum) / (maximum - minimum)) * 100;

/** CSS transform showing `range` and `domain` in a 100 × 100 view box. */
export const getViewTransform = (
  { start, end }: MonthRange,
  { minimum, maximum }: ValueDomain
): string => {
  const scaleX = 100 / Math.max(1, end - start);
  const scaleY = 100 / (maximum - minimum);

  return `translate(${-start * scaleX}px, ${100 + minimum * scaleY}px) scale(${scaleX}, ${-scaleY})`;
};

export type LineReading = {
  value: number | null;
  /** The line stops before that month: this is its last value. */
  isPast: boolean;
};

/** Value of a line at a month, its last one once it has ended. */
export const readLine = (
  { values }: ChartLine,
  position: number,
  { keepsLastValue }: { keepsLastValue: boolean }
): LineReading => {
  const isPast = position >= values.length;

  return {
    value:
      (isPast && keepsLastValue ? values.at(-1) : values[position]) ?? null,
    isPast,
  };
};

/** The lines by decreasing reading, the hidden ones last. */
export const sortByReading = <
  Entry extends LineReading & { isVisible: boolean },
>(
  entries: Entry[]
): Entry[] =>
  [...entries].sort(
    (entryA, entryB) =>
      Number(entryB.isVisible) - Number(entryA.isVisible) ||
      (entryB.value ?? -1) - (entryA.value ?? -1)
  );

export type YearlyValues = { name: string; valueByYear: Map<number, number> };

/** Yearly figures: the sum of the months, or the total reached at year end. */
export const getYearlyValues = (
  histories: NamedSeries[],
  isCumulative: boolean
): { years: number[]; rows: YearlyValues[] } => {
  const sumByYear = ({ firstMonth, values }: MonthlySeries) => {
    const valueByYear = new Map<number, number>();
    for (const [index, value] of values.entries()) {
      const year = Math.floor((toMonthIndex(firstMonth) + index) / 12);
      valueByYear.set(
        year,
        isCumulative ? value : (valueByYear.get(year) ?? 0) + value
      );
    }
    return valueByYear;
  };
  const rows = histories.map(({ name, series }) => ({
    name,
    valueByYear: series ? sumByYear(series) : new Map<number, number>(),
  }));

  return {
    years: [
      ...new Set(rows.flatMap(({ valueByYear }) => [...valueByYear.keys()])),
    ].sort((yearA, yearB) => yearA - yearB),
    rows,
  };
};

/** `YYYY-MM/YYYY-MM` covered by the histories, for structured data. */
export const getTemporalCoverage = (
  histories: NamedSeries[]
): string | undefined => {
  const allSeries = histories.flatMap(({ series }) => (series ? [series] : []));
  if (allSeries.length === 0) return undefined;

  const start = Math.min(
    ...allSeries.map(({ firstMonth }) => toMonthIndex(firstMonth))
  );
  const end = Math.max(...allSeries.map(getLastMonthIndex));

  return `${toMonth(start)}/${toMonth(end)}`;
};
