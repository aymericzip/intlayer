import { PAGE_FLOW_ENTRANCE } from '@intlayer/backend-contract/analytics';
import { AnalyticsJourneyModel } from '@schemas/analyticsFunnel.schema';
import { toVisitCondition, type VisitorCondition } from '@utils/visitorFilter';
import type { Types } from 'mongoose';
import type { AnalyticsJourneyStep } from '@/types/analytics.types';

/** Latest visits read by a report. */
const MAX_VISITS_PER_REPORT = 100_000;

/** Longest time a tab is followed before the window, to read its last pages. */
const LONGEST_VISIT_MS = 24 * 60 * 60 * 1000;

/** Page views of one key, as the counters give them. */
export type ViewRow = { _id: string; views: number };

/** Page views of a window. */
export type WindowViews = {
  byBucket: ViewRow[];
  byLocale: ViewRow[];
  byPage: ViewRow[];
};

type VisitSteps = { steps: AnalyticsJourneyStep[] };

const addTo = (counts: Map<string, number>, key: string): void => {
  counts.set(key, (counts.get(key) ?? 0) + 1);
};

const toViewRows = (counts: Map<string, number>): ViewRow[] =>
  [...counts]
    .map(([_id, views]) => ({ _id, views }))
    .sort((first, second) => second.views - first.views);

/** Pages of a visit seen since a date, oldest first. */
const getPages = ({ steps }: VisitSteps, since: Date): AnalyticsJourneyStep[] =>
  steps.filter(({ type, at }) => type === 'page' && at >= since);

/**
 * Leaves out the pages of visits seen in other languages or on other domains.
 *
 * @param visits - The visits.
 * @param condition - Languages and domains to keep, all by default.
 */
export const keepMatchingSteps = async function* (
  visits: AsyncIterable<VisitSteps>,
  { locale, domain }: Pick<VisitorCondition, 'locale' | 'domain'>
): AsyncGenerator<VisitSteps> {
  for await (const { steps } of visits) {
    yield {
      steps: steps.filter(
        (step) =>
          (!locale || locale.$in.includes(step.locale ?? '')) &&
          (!domain || domain.$in.includes(step.domain ?? ''))
      ),
    };
  }
};

/**
 * Reads the visits of a window, latest first. The daily counters know nothing
 * of the visitors: a report filtered by identity or attribute reads these. Only
 * the pages in the languages and on the domains of the scope are given.
 *
 * @param scope - The project, and the visitors.
 * @param since - Start of the window.
 */
export const readVisits = (
  scope: { projectId: Types.ObjectId } & VisitorCondition,
  since: Date
): AsyncIterable<VisitSteps> => {
  const visits = AnalyticsJourneyModel.find(
    {
      ...toVisitCondition(scope),
      startedAt: { $gte: new Date(since.getTime() - LONGEST_VISIT_MS) },
    },
    { _id: 0, steps: 1 }
  )
    .sort({ startedAt: -1 })
    .limit(MAX_VISITS_PER_REPORT)
    .lean<VisitSteps[]>()
    .cursor({ batchSize: 1_000 }) as unknown as AsyncIterable<VisitSteps>;

  return scope.locale || scope.domain
    ? keepMatchingSteps(visits, scope)
    : visits;
};

/**
 * Counts the page views of visits, by date, locale and page.
 *
 * @param visits - The visits.
 * @param since - Start of the window.
 * @param toBucket - Bucket of a date.
 * @param maxPages - Pages kept, most viewed first.
 * @param seriesSince - Start of the series, when before the window.
 */
export const countVisitViews = async (
  visits: AsyncIterable<VisitSteps>,
  since: Date,
  toBucket: (date: Date) => string,
  maxPages: number,
  seriesSince: Date = since
): Promise<WindowViews> => {
  const byBucket = new Map<string, number>();
  const byLocale = new Map<string, number>();
  const byPage = new Map<string, number>();

  for await (const visit of visits) {
    for (const { value, locale = '', at } of getPages(visit, seriesSince)) {
      addTo(byBucket, toBucket(at));
      if (at < since) continue;
      addTo(byLocale, locale);
      addTo(byPage, value);
    }
  }

  return {
    byBucket: toViewRows(byBucket),
    byLocale: toViewRows(byLocale),
    byPage: toViewRows(byPage).slice(0, maxPages),
  };
};

/**
 * Counts the page views and the navigations between pages of visits.
 *
 * @param visits - The visits.
 * @param since - Start of the window.
 */
export const countVisitNavigations = async (
  visits: AsyncIterable<VisitSteps>,
  since: Date
): Promise<{
  views: Map<string, number>;
  /** Navigations by page left, then by page reached. */
  transitions: Map<string, Map<string, number>>;
}> => {
  const views = new Map<string, number>();
  const transitions = new Map<string, Map<string, number>>();

  for await (const visit of visits) {
    let fromUrl: string = PAGE_FLOW_ENTRANCE;

    for (const { value: toUrl } of getPages(visit, since)) {
      addTo(views, toUrl);

      // The same page in another language is not a navigation
      if (toUrl !== fromUrl) {
        const nextPages = transitions.get(fromUrl) ?? new Map<string, number>();

        addTo(nextPages, toUrl);
        transitions.set(fromUrl, nextPages);
      }
      fromUrl = toUrl;
    }
  }

  return { views, transitions };
};
