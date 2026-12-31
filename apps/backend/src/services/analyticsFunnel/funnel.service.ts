import {
  FUNNEL_MAX_PER_PROJECT,
  type FunnelInput,
  type FunnelRange,
  type FunnelReport,
  type FunnelReportRequest,
  type FunnelTargetOption,
} from '@intlayer/backend-contract/analytics';
import { AnalyticsRollupModel } from '@schemas/analyticsEvent.schema';
import {
  AnalyticsFunnelModel,
  AnalyticsJourneyModel,
} from '@schemas/analyticsFunnel.schema';
import { GenericError } from '@utils/errors';
import { getVisitorCondition, toVisitCondition } from '@utils/visitorFilter';
import type { Types } from 'mongoose';
import type { AnalyticsFunnelDocument } from '@/types/analytics.types';
import { createFunnelAccumulator, type FunnelVisit } from './funnelReport';
import { normalizePagePath } from './journey.service';

const DAY_MS = 24 * 60 * 60 * 1000;

const RANGE_DAYS: Record<FunnelRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

/** Latest visits read by a report. */
const MAX_VISITS_PER_REPORT = 100_000;

/** Page/locale and goal/locale counters read to list the targets. */
const MAX_TARGET_ROWS = 5_000;

/** Pages and goals offered to build steps. */
const MAX_TARGET_OPTIONS = 500;

/** Start of the first UTC day of a window, today included. */
const getRangeStart = (range: FunnelRange, now: Date): Date => {
  const start = new Date(now.getTime() - (RANGE_DAYS[range] - 1) * DAY_MS);
  start.setUTCHours(0, 0, 0, 0);

  return start;
};

/**
 * Saved funnels of a project, oldest first.
 *
 * @param projectId - The project.
 */
export const findFunnels = async (
  projectId: Types.ObjectId
): Promise<AnalyticsFunnelDocument[]> =>
  await AnalyticsFunnelModel.find({ projectId }).sort({ createdAt: 1 });

/**
 * Saves a funnel.
 *
 * @param projectId - The project.
 * @param input - Name and steps.
 * @param creatorId - User saving it.
 * @throws GenericError `FUNNEL_LIMIT_REACHED`.
 */
export const createFunnel = async (
  projectId: Types.ObjectId,
  { name, steps }: FunnelInput,
  creatorId: Types.ObjectId | string
): Promise<AnalyticsFunnelDocument> => {
  const funnelCount = await AnalyticsFunnelModel.countDocuments({ projectId });

  if (funnelCount >= FUNNEL_MAX_PER_PROJECT) {
    throw new GenericError('FUNNEL_LIMIT_REACHED', { funnelCount });
  }

  return await AnalyticsFunnelModel.create({
    projectId,
    name,
    steps,
    creatorId,
  });
};

/**
 * Renames a funnel or changes its steps.
 *
 * @param projectId - The project.
 * @param funnelId - Id of the funnel.
 * @param input - New name and steps.
 * @throws GenericError `FUNNEL_NOT_FOUND`.
 */
export const updateFunnel = async (
  projectId: Types.ObjectId,
  funnelId: string,
  { name, steps }: FunnelInput
): Promise<AnalyticsFunnelDocument> => {
  const funnel = await AnalyticsFunnelModel.findOneAndUpdate(
    { _id: funnelId, projectId },
    { $set: { name, steps } },
    { returnDocument: 'after' }
  );

  if (!funnel) throw new GenericError('FUNNEL_NOT_FOUND', { funnelId });

  return funnel;
};

/**
 * Deletes a funnel.
 *
 * @param projectId - The project.
 * @param funnelId - Id of the funnel.
 * @throws GenericError `FUNNEL_NOT_FOUND`.
 */
export const deleteFunnel = async (
  projectId: Types.ObjectId,
  funnelId: string
): Promise<AnalyticsFunnelDocument> => {
  const funnel = await AnalyticsFunnelModel.findOneAndDelete({
    _id: funnelId,
    projectId,
  });

  if (!funnel) throw new GenericError('FUNNEL_NOT_FOUND', { funnelId });

  return funnel;
};

/** Daily counters of one page or goal in one locale. */
export type TargetCounter = {
  url?: string;
  goal?: string;
  locale?: string;
  count: number;
};

/**
 * Pages and goals from their counters, most frequent first. The languages of
 * a page (`/pricing`, `/fr/pricing`) make one page.
 *
 * @param counters - Counters by page or goal, and locale.
 * @param locales - Locales of the project.
 */
export const buildTargetOptions = (
  counters: TargetCounter[],
  locales: readonly string[]
): FunnelTargetOption[] => {
  const options = new Map<
    string,
    Omit<FunnelTargetOption, 'locales'> & { byLocale: Map<string, number> }
  >();

  for (const { url, goal, locale = '', count } of counters) {
    const type = goal ? 'goal' : 'page';
    const value = goal ?? normalizePagePath(url ?? '', [...locales, locale]);
    const key = `${type}:${value}`;
    const option = options.get(key) ?? {
      type,
      value,
      count: 0,
      byLocale: new Map<string, number>(),
    };

    option.count += count;
    if (locale) {
      option.byLocale.set(locale, (option.byLocale.get(locale) ?? 0) + count);
    }
    options.set(key, option);
  }

  return [...options.values()]
    .sort((first, second) => second.count - first.count)
    .map(({ byLocale, ...option }) => ({
      ...option,
      locales: [...byLocale]
        .sort(([, first], [, second]) => second - first)
        .map(([locale]) => locale),
    }));
};

/**
 * Pages and goals seen over a window, to build steps from. Read from the daily
 * counters, so they are listed before any visit was kept for the funnels.
 *
 * @param projectId - The project.
 * @param range - The window.
 * @param locales - Locales of the project.
 */
export const getFunnelTargets = async (
  projectId: Types.ObjectId,
  range: FunnelRange,
  locales: string[]
): Promise<FunnelTargetOption[]> => {
  const startDay = getRangeStart(range, new Date()).toISOString().slice(0, 10);

  const loadCounters = (
    type: 'page_view' | 'conversion',
    field: 'url' | 'goal'
  ) =>
    AnalyticsRollupModel.aggregate<TargetCounter>([
      {
        $match: {
          projectId,
          ...getVisitorCondition(),
          type,
          day: { $gte: startDay },
          [field]: { $nin: [null, ''] },
          // Goals attributed to an experiment repeat a goal
          ...(type === 'conversion' && { experimentKey: null }),
        },
      },
      {
        $group: {
          _id: { value: `$${field}`, locale: '$locale' },
          count: { $sum: '$count' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: MAX_TARGET_ROWS },
      {
        $project: {
          _id: 0,
          [field]: '$_id.value',
          locale: '$_id.locale',
          count: 1,
        },
      },
    ]);

  const [goals, pages] = await Promise.all([
    loadCounters('conversion', 'goal'),
    loadCounters('page_view', 'url'),
  ]);

  return [goals, pages].flatMap((counters) =>
    buildTargetOptions(counters, locales).slice(0, MAX_TARGET_OPTIONS)
  );
};

/**
 * Conversion of the visits started in a window through the steps of a funnel.
 *
 * @param projectId - The project.
 * @param request - Steps, window, visitors, and language, country or attribute to limit it to.
 * @param locales - Locales of the project.
 */
export const runFunnelReport = async (
  projectId: Types.ObjectId,
  { steps, range, segment, visitors }: FunnelReportRequest,
  locales: string[]
): Promise<FunnelReport> => {
  const accumulator = createFunnelAccumulator(steps, {
    locales,
    entryLocales: visitors?.locales,
    entryDomains: visitors?.domains,
    segment,
  });
  const firstVisitQuery = AnalyticsJourneyModel.findOne(
    { projectId },
    { startedAt: 1 }
  )
    .sort({ startedAt: 1 })
    .lean<{ startedAt: Date } | null>();

  const visits = AnalyticsJourneyModel.find(
    {
      projectId,
      ...toVisitCondition(getVisitorCondition(visitors)),
      startedAt: { $gte: getRangeStart(range, new Date()) },
    },
    { _id: 0, country: 1, session: 1, steps: 1 }
  )
    .sort({ startedAt: -1 })
    .limit(MAX_VISITS_PER_REPORT + 1)
    .lean<FunnelVisit>()
    .cursor({ batchSize: 1_000 });

  let visitCount = 0;

  for await (const visit of visits) {
    visitCount += 1;
    if (visitCount > MAX_VISITS_PER_REPORT) break;
    accumulator.addVisit(visit as FunnelVisit);
  }

  const firstVisit = await firstVisitQuery;

  return {
    range,
    ...accumulator.getResult(),
    dataSince: firstVisit?.startedAt.toISOString() ?? null,
    isTruncated: visitCount > MAX_VISITS_PER_REPORT,
  };
};
