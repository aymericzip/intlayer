/** One value per month, without gap, starting on `firstMonth`. */
export type MonthlySeries = {
  /** `YYYY-MM`. */
  firstMonth: string;
  values: number[];
};

/** The history of one compared package or repository. */
export type NamedSeries = {
  name: string;
  /** `null` when the snapshot does not hold it. */
  series: MonthlySeries | null;
};

/**
 * Monthly history of every package and repository the docs compare, committed
 * in `src/data/repositoryStats.json`. The build reads it instead of calling
 * npm and GitHub, and `scripts/update-repository-stats.ts` extends it.
 */
export type RepositoryStatsSnapshot = {
  /** Total commits on the default branch at the end of each month. */
  githubCommits: Record<string, MonthlySeries>;
  /** Total stars at the end of each month, estimated between samples. */
  githubStars: Record<string, MonthlySeries>;
  /** Downloads of each month. */
  npmDownloads: Record<string, MonthlySeries>;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** npm counts a day up to two days late, answering 0 until then. */
const NPM_UNCOUNTED_DAYS = 2;

/** Months since year 0 of a date starting with `YYYY-MM`. */
export const toMonthIndex = (date: string): number =>
  Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;

/** Inverse of {@link toMonthIndex}, as `YYYY-MM`. */
export const toMonth = (monthIndex: number): string =>
  `${Math.floor(monthIndex / 12)}-${String((monthIndex % 12) + 1).padStart(2, '0')}`;

/** Index of the last month a series holds. */
export const getLastMonthIndex = ({
  firstMonth,
  values,
}: MonthlySeries): number => toMonthIndex(firstMonth) + values.length - 1;

/** Last month that ended long enough ago for npm to have counted all of it. */
export const getLastCompleteMonthIndex = (now: number = Date.now()): number =>
  toMonthIndex(new Date(now - NPM_UNCOUNTED_DAYS * DAY_IN_MS).toISOString()) -
  1;

/**
 * `values` starting on `firstMonthIndex`, without the empty months preceding
 * the first value. `null` when nothing is left.
 */
export const createMonthlySeries = (
  firstMonthIndex: number,
  values: number[]
): MonthlySeries | null => {
  const firstValueIndex = values.findIndex((value) => value > 0);

  return firstValueIndex === -1
    ? null
    : {
        firstMonth: toMonth(firstMonthIndex + firstValueIndex),
        values: values.slice(firstValueIndex),
      };
};

/** Adds the months following the last one of `series`. */
export const appendMonths = (
  series: MonthlySeries,
  nextValues: number[]
): MonthlySeries => ({
  ...series,
  values: [...series.values, ...nextValues],
});

/** Running total of `dates` at the end of each month, up to `lastMonthIndex`. */
export const countByMonthEnd = (
  dates: string[],
  lastMonthIndex: number
): MonthlySeries | null => {
  const monthIndexes = dates
    .map(toMonthIndex)
    .filter((monthIndex) => monthIndex <= lastMonthIndex)
    .sort((monthIndexA, monthIndexB) => monthIndexA - monthIndexB);
  const [firstMonthIndex] = monthIndexes;

  if (firstMonthIndex === undefined) return null;

  const values = Array.from(
    { length: lastMonthIndex - firstMonthIndex + 1 },
    () => 0
  );
  for (const monthIndex of monthIndexes) {
    values[monthIndex - firstMonthIndex] += 1;
  }

  let total = 0;
  return {
    firstMonth: toMonth(firstMonthIndex),
    values: values.map((value) => (total += value)),
  };
};

/** The series of each name in `record`, in the order of `names`. */
export const pickSeries = (
  record: Record<string, MonthlySeries>,
  names: string[]
): NamedSeries[] =>
  names.map((name) => ({
    name,
    // Own keys only: `constructor` reads as missing
    series: Object.hasOwn(record, name) ? record[name] : null,
  }));

/** Splits a comma separated markdown attribute into trimmed, non-empty items. */
export const splitCommaList = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
