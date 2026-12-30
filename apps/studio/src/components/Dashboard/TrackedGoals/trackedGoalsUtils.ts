import type {
  AnalyticsReport,
  AnalyticsReportRequest,
  VisitorFilter,
} from '@intlayer/backend-contract/analytics';

/** Value the report gives a missing dimension. */
export const NOT_SET = '(not set)';

/** Windows the goals can be read over, in days. */
export const TRACKED_GOAL_RANGES = [7, 30, 90] as const;

export type TrackedGoalRange = (typeof TRACKED_GOAL_RANGES)[number];

/** One day of a goal. */
export type TrackedGoalDay = { day: string; conversions: number };

/** A goal sent with `track()`, over the window. */
export type TrackedGoal = {
  goal: string;
  conversions: number;
  /** Sum of the values sent with the goal. */
  value: number;
  /** One entry per day of the window, oldest first. */
  series: TrackedGoalDay[];
};

/** Conversions of a goal attributed to one experiment, by arm. */
export type GoalExperiment = {
  experimentKey: string;
  conversions: number;
  variants: { variant: string; conversions: number }[];
};

/** Date range of the last `days` days, today included. */
const getDateRange = (days: TrackedGoalRange) => ({
  startDate: `${days - 1}daysAgo`,
  endDate: 'today',
});

/**
 * Report of the goals sent on their own (`track()`), by day. Conversions
 * attributed to an experiment repeat a goal, so they are left out.
 *
 * @param days - Window, in days.
 * @param visitors - Visitors to keep.
 */
export const getTrackedGoalsRequest = (
  days: TrackedGoalRange,
  visitors?: VisitorFilter
): AnalyticsReportRequest => ({
  dateRanges: [getDateRange(days)],
  dimensions: ['goal', 'date'],
  metrics: ['conversions', 'conversionValue'],
  dimensionFilters: [
    { dimension: 'experimentKey', operator: 'exact', value: NOT_SET },
  ],
  ...(visitors && { visitors }),
  limit: 10_000,
});

/**
 * Report of the experiments every goal was attributed to, by arm.
 *
 * @param days - Window, in days.
 * @param visitors - Visitors to keep.
 */
export const getGoalExperimentsRequest = (
  days: TrackedGoalRange,
  visitors?: VisitorFilter
): AnalyticsReportRequest => ({
  dateRanges: [getDateRange(days)],
  dimensions: ['goal', 'experimentKey', 'variant'],
  metrics: ['conversions'],
  dimensionFilters: [
    {
      dimension: 'experimentKey',
      operator: 'exact',
      value: NOT_SET,
      not: true,
    },
  ],
  ...(visitors && { visitors }),
  limit: 10_000,
});

/**
 * Every UTC day from `startDate` to `endDate` (`YYYY-MM-DD`), both included.
 *
 * @param startDate - First day.
 * @param endDate - Last day.
 */
export const listDays = (startDate: string, endDate: string): string[] => {
  const days: string[] = [];
  const current = new Date(`${startDate}T00:00:00Z`);
  const last = new Date(`${endDate}T00:00:00Z`);

  while (current <= last) {
    days.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return days;
};

/** Number of a report row field, 0 when missing. */
const readNumber = (value: string | number | undefined): number =>
  typeof value === 'number' ? value : Number(value) || 0;

/**
 * Goals of a {@link getTrackedGoalsRequest} report, most frequent first, each
 * with a value for every day of the window.
 *
 * @param report - The report.
 */
export const buildTrackedGoals = (report: AnalyticsReport): TrackedGoal[] => {
  const dateRange = report.dateRanges[0];
  const days = dateRange
    ? listDays(dateRange.startDate, dateRange.endDate)
    : [];
  const goals = new Map<string, TrackedGoal & { byDay: Map<string, number> }>();

  for (const row of report.rows) {
    const goal = String(row.goal ?? '');

    if (!goal || goal === NOT_SET) continue;

    const trackedGoal = goals.get(goal) ?? {
      goal,
      conversions: 0,
      value: 0,
      series: [],
      byDay: new Map<string, number>(),
    };
    const conversions = readNumber(row.conversions);
    const day = String(row.date);

    trackedGoal.conversions += conversions;
    trackedGoal.value += readNumber(row.conversionValue);
    trackedGoal.byDay.set(day, (trackedGoal.byDay.get(day) ?? 0) + conversions);
    goals.set(goal, trackedGoal);
  }

  return [...goals.values()]
    .map(({ byDay, ...trackedGoal }) => ({
      ...trackedGoal,
      series: days.map((day) => ({ day, conversions: byDay.get(day) ?? 0 })),
    }))
    .sort(
      (first, second) =>
        second.conversions - first.conversions ||
        first.goal.localeCompare(second.goal)
    );
};

/**
 * Experiments of a {@link getGoalExperimentsRequest} report by goal, most
 * conversions first, arms sorted by name.
 *
 * @param report - The report.
 */
export const buildGoalExperiments = (
  report: AnalyticsReport
): Map<string, GoalExperiment[]> => {
  const experimentsByGoal = new Map<string, Map<string, GoalExperiment>>();

  for (const row of report.rows) {
    const experimentKey = String(row.experimentKey ?? '');

    if (!experimentKey || experimentKey === NOT_SET) continue;

    const goal = String(row.goal ?? '');
    const experiments =
      experimentsByGoal.get(goal) ?? new Map<string, GoalExperiment>();
    const experiment = experiments.get(experimentKey) ?? {
      experimentKey,
      conversions: 0,
      variants: [],
    };
    const conversions = readNumber(row.conversions);

    experiment.conversions += conversions;
    experiment.variants.push({ variant: String(row.variant), conversions });
    experiments.set(experimentKey, experiment);
    experimentsByGoal.set(goal, experiments);
  }

  return new Map(
    [...experimentsByGoal].map(([goal, experiments]) => [
      goal,
      [...experiments.values()]
        .map((experiment) => ({
          ...experiment,
          variants: [...experiment.variants].sort((first, second) =>
            first.variant.localeCompare(second.variant)
          ),
        }))
        .sort((first, second) => second.conversions - first.conversions),
    ])
  );
};
