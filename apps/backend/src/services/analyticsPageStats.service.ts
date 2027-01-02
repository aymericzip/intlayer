import type { SitePageStats } from '@intlayer/backend-contract/siteFeatures';
import {
  AnalyticsLiveActivityModel,
  AnalyticsRollupModel,
} from '@schemas/analyticsEvent.schema';
import { AnalyticsJourneyModel } from '@schemas/analyticsFunnel.schema';
import {
  getFirstDataDay,
  LIVE_WINDOW_MINUTES,
} from '@services/analytics.service';
import { normalizePagePath } from '@services/analyticsFunnel/journey.service';
import { getVisitorCondition } from '@utils/visitorFilter';
import type { Types } from 'mongoose';

/** Length of the window, today included. */
export const PAGE_STATS_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Longest path the events are stored with. */
const MAX_STORED_PATH_LENGTH = 512;

/** UTC day (`YYYY-MM-DD`), a number of days before a date. */
const getDayBefore = (now: number, days: number): string =>
  new Date(now - days * DAY_MS).toISOString().slice(0, 10);

/**
 * Paths a page is stored under: the daily counters keep the locale prefix and
 * the trailing slash of the URL.
 *
 * @param path - Path without its locale.
 * @param locales - Locales of the project.
 */
export const getStoredPagePaths = (
  path: string,
  locales: readonly string[]
): string[] => {
  const pathWithoutSlash = path === '/' ? '' : path;
  const prefixes = [
    '',
    ...locales.flatMap((locale) => [`/${locale}`, `/${locale.toLowerCase()}`]),
  ];
  const storedPaths = prefixes
    .flatMap((prefix) => [
      `${prefix}${pathWithoutSlash}`,
      `${prefix}${pathWithoutSlash}/`,
    ])
    .filter(Boolean)
    .map((storedPath) => storedPath.slice(0, MAX_STORED_PATH_LENGTH));

  return [...new Set(storedPaths)];
};

/** Views of a page in one language on one day. */
type PageViewRow = { _id: { day: string; locale?: string }; views: number };

/**
 * Visits of one page over the last 30 days, every language together and
 * without those of the team, as in the reports of Studio.
 *
 * @param projectId - The project.
 * @param pathname - Path of the page, with or without its locale.
 * @param locales - Locales of the project.
 */
export const getPageStats = async (
  projectId: Types.ObjectId,
  pathname: string,
  locales: readonly string[]
): Promise<SitePageStats> => {
  const now = Date.now();
  const path = normalizePagePath(pathname, locales);
  const storedPaths = getStoredPagePaths(path, locales);
  const scope = { projectId, ...getVisitorCondition() };
  const firstDay = getDayBefore(now, PAGE_STATS_DAYS - 1);
  const firstPreviousDay = getDayBefore(now, 2 * PAGE_STATS_DAYS - 1);
  const since = new Date(`${firstDay}T00:00:00.000Z`);

  const [rows, visits, activeSessions, firstDataDay] = await Promise.all([
    AnalyticsRollupModel.aggregate<PageViewRow>([
      {
        $match: {
          ...scope,
          type: 'page_view',
          day: { $gte: firstPreviousDay },
          url: { $in: storedPaths },
        },
      },
      {
        $group: {
          _id: { day: '$day', locale: '$locale' },
          views: { $sum: '$count' },
        },
      },
    ]),
    AnalyticsJourneyModel.countDocuments({
      ...scope,
      // A tab opened the day before can still be in use
      startedAt: { $gte: new Date(since.getTime() - DAY_MS) },
      steps: {
        $elemMatch: {
          type: 'page',
          value: path.slice(0, MAX_STORED_PATH_LENGTH),
          at: { $gte: since },
        },
      },
    }),
    AnalyticsLiveActivityModel.distinct('sessionHash', {
      ...scope,
      minute: {
        $gte: new Date(now - LIVE_WINDOW_MINUTES * 60_000)
          .toISOString()
          .slice(0, 16),
      },
      url: { $in: storedPaths },
    }),
    getFirstDataDay(projectId),
  ]);

  const viewsByDay = new Map<string, number>();
  const viewsByLocale = new Map<string, number>();
  let views = 0;
  let previousViews = 0;

  for (const { _id, views: rowViews } of rows) {
    if (_id.day < firstDay) {
      previousViews += rowViews;
      continue;
    }
    const locale = _id.locale ?? '';

    views += rowViews;
    viewsByDay.set(_id.day, (viewsByDay.get(_id.day) ?? 0) + rowViews);
    viewsByLocale.set(locale, (viewsByLocale.get(locale) ?? 0) + rowViews);
  }

  return {
    path,
    days: PAGE_STATS_DAYS,
    views,
    previousViews:
      firstDataDay && firstDataDay <= firstPreviousDay ? previousViews : null,
    visits,
    activeVisits: activeSessions.length,
    series: Array.from({ length: PAGE_STATS_DAYS }, (_, index) => {
      const day = getDayBefore(now, PAGE_STATS_DAYS - 1 - index);

      return { day, views: viewsByDay.get(day) ?? 0 };
    }),
    byLocale: [...viewsByLocale]
      .filter(([locale]) => locale !== '')
      .map(([locale, localeViews]) => ({ locale, views: localeViews }))
      .sort((first, second) => second.views - first.views),
  };
};
