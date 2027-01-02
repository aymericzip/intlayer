import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const DAY_MS = 24 * 60 * 60 * 1000;
const getDay = (daysAgo: number): string =>
  new Date(Date.now() - daysAgo * DAY_MS).toISOString().slice(0, 10);

const aggregate = vi.fn(async (_pipeline: object[]) => [
  { _id: { day: getDay(0), locale: 'en' }, views: 3 },
  { _id: { day: getDay(0), locale: 'fr' }, views: 5 },
  { _id: { day: getDay(29), locale: 'fr' }, views: 1 },
  { _id: { day: getDay(30), locale: 'fr' }, views: 4 },
]);
const countDocuments = vi.fn(async (_filter: object) => 6);
const getFirstDataDay = vi.fn(async () => getDay(90));

vi.mock('@schemas/analyticsEvent.schema', () => ({
  AnalyticsRollupModel: { aggregate },
  AnalyticsLiveActivityModel: { distinct: async () => ['a', 'b'] },
}));
vi.mock('@schemas/analyticsFunnel.schema', () => ({
  AnalyticsJourneyModel: { countDocuments },
}));
vi.mock('@services/analytics.service', () => ({
  getFirstDataDay,
  LIVE_WINDOW_MINUTES: 30,
}));

const { getPageStats, getStoredPagePaths } =
  await import('./analyticsPageStats.service');

const projectId = new Types.ObjectId();

beforeEach(() => {
  aggregate.mockClear();
  countDocuments.mockClear();
});

describe('getStoredPagePaths', () => {
  it('lists the path of each language, with and without a slash', () => {
    expect(getStoredPagePaths('/pricing', ['fr'])).toEqual([
      '/pricing',
      '/pricing/',
      '/fr/pricing',
      '/fr/pricing/',
    ]);
    expect(getStoredPagePaths('/', ['en-GB'])).toEqual([
      '/',
      '/en-GB',
      '/en-GB/',
      '/en-gb',
      '/en-gb/',
    ]);
  });
});

describe('getPageStats', () => {
  it('adds up the languages of the page and compares with the window before', async () => {
    const stats = await getPageStats(projectId, '/fr/pricing/', ['en', 'fr']);

    expect(stats).toMatchObject({
      path: '/pricing',
      views: 9,
      previousViews: 4,
      visits: 6,
      activeVisits: 2,
      byLocale: [
        { locale: 'fr', views: 6 },
        { locale: 'en', views: 3 },
      ],
    });
    expect(stats.series).toHaveLength(30);
    expect(stats.series[0]).toEqual({ day: getDay(29), views: 1 });
    expect(stats.series.at(-1)).toEqual({ day: getDay(0), views: 8 });
  });

  it('leaves the team out', async () => {
    await getPageStats(projectId, '/', ['en']);

    const profile = { $ne: 'team' };
    expect(aggregate.mock.calls[0]?.[0][0]).toMatchObject({
      $match: { profile },
    });
    expect(countDocuments.mock.calls[0]?.[0]).toMatchObject({ profile });
  });

  it('compares with nothing when the window before is incomplete', async () => {
    getFirstDataDay.mockResolvedValueOnce(getDay(40));

    expect(
      (await getPageStats(projectId, '/', ['en'])).previousViews
    ).toBeNull();
  });
});
