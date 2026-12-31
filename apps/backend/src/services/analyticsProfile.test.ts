import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

type UpdateOperation = {
  updateOne: {
    filter: Record<string, unknown>;
    update: Record<string, Record<string, unknown>>;
  };
};

type ModelName = 'rollup' | 'visitor' | 'shortTerm' | 'transition' | 'live';

const { writes, matches, deletions, deviceRows, createModelStub } = vi.hoisted(
  () => {
    const recordedWrites: Record<string, UpdateOperation[]> = {};
    const recordedMatches: Record<string, unknown>[] = [];
    const recordedDeletions: Record<string, unknown>[] = [];
    const storedDeviceRows: Record<string, unknown>[] = [];

    return {
      writes: recordedWrites,
      matches: recordedMatches,
      deletions: recordedDeletions,
      deviceRows: storedDeviceRows,
      createModelStub: (name: ModelName) => ({
        bulkWrite: async (operations: UpdateOperation[]) => {
          recordedWrites[name] = operations;
        },
        deleteMany: async (filter: Record<string, unknown>) => {
          recordedDeletions.push(filter);
        },
        countDocuments: async (filter: Record<string, unknown>) => {
          recordedMatches.push(filter);
          return 0;
        },
        aggregate: async (pipeline: { $match: Record<string, unknown> }[]) => {
          const { $match } = pipeline[0]!;
          recordedMatches.push($match);
          return 'device' in $match ? storedDeviceRows : [];
        },
        findOne: () => ({
          sort: () => ({ lean: async () => null }),
        }),
        find: () => ({ lean: async () => [] }),
      }),
    };
  }
);

const recordExperimentActivity = vi.fn(async () => []);
const recordJourney = vi.fn(async () => {});

vi.mock('@schemas/analyticsEvent.schema', () => ({
  AnalyticsRollupModel: createModelStub('rollup'),
  AnalyticsVisitorModel: createModelStub('visitor'),
  AnalyticsShortTermRollupModel: createModelStub('shortTerm'),
  AnalyticsPageTransitionModel: createModelStub('transition'),
  AnalyticsLiveActivityModel: createModelStub('live'),
}));
const visits: { steps: Record<string, unknown>[] }[] = [];

vi.mock('@schemas/analyticsFunnel.schema', () => ({
  AnalyticsJourneyModel: {
    find: (filter: Record<string, unknown>) => {
      matches.push(filter);
      const query = {
        sort: () => query,
        limit: () => query,
        lean: () => query,
        cursor: () => visits,
      };

      return query;
    },
  },
}));
vi.mock('@schemas/project.schema', () => ({ ProjectModel: {} }));
vi.mock('@services/experiment/experimentParticipation.service', () => ({
  recordExperimentActivity,
}));
vi.mock(
  '@services/analyticsFunnel/journey.service',
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import('@services/analyticsFunnel/journey.service')
    >()),
    recordJourney,
  })
);

const { getAudience, getPageFlow, getVisitorAttributes, ingestEvents } =
  await import('./analytics.service');

const projectId = new Types.ObjectId();

const ingest = async (context: Parameters<typeof ingestEvents>[2] = {}) =>
  ingestEvents(
    projectId,
    [
      { type: 'page_view', url: '/', locale: 'en', t: Date.now() },
      {
        type: 'content_exposure',
        dictionaryKey: 'hero',
        keyPath: 'title',
        locale: 'en',
        experimentKey: 'hero-test',
        variant: 'a',
        t: Date.now(),
      },
    ] as Parameters<typeof ingestEvents>[1],
    { sessionId: 'session', visitorId: 'visitor', ...context }
  );

const getFilter = (name: ModelName) => writes[name]?.[0]?.updateOne.filter;

beforeEach(() => {
  visits.length = 0;
  for (const name of Object.keys(writes)) writes[name] = [];
  matches.length = 0;
  deletions.length = 0;
  deviceRows.length = 0;
  recordExperimentActivity.mockClear();
  recordJourney.mockClear();
});

describe('ingestEvents', () => {
  it('keeps the counters of the visitors without a profile', async () => {
    await ingest();

    const rollup = writes.rollup?.[0]?.updateOne;
    expect(rollup?.update.$setOnInsert).not.toHaveProperty('profile');
    // `null` matches the counters older than the profiles
    expect(getFilter('shortTerm')).toMatchObject({ profile: null });
    expect(deletions).toHaveLength(0);
  });

  it('counts the team apart', async () => {
    await ingest();
    const anonymousKey = String(getFilter('rollup')?.dedupKey);
    await ingest({ profile: 'team' });

    const rollup = writes.rollup?.[0]?.updateOne;
    const profileKey = String(rollup?.filter.dedupKey);
    // The key of the visitors without a profile did not change
    expect(profileKey.startsWith(anonymousKey)).toBe(true);
    expect(profileKey.slice(anonymousKey.length)).toContain('team');
    expect(rollup?.update.$setOnInsert).toMatchObject({ profile: 'team' });
    expect(getFilter('shortTerm')).toMatchObject({ profile: 'team' });
    expect(writes.visitor?.[0]?.updateOne.update.$set).toEqual({
      profile: 'team',
    });
    expect(recordJourney.mock.calls.at(-1)?.at(-1)).toMatchObject({
      visitor: { profile: 'team' },
    });
  });

  it('counts a signed-in user once, without the tab they signed in from', async () => {
    await ingest({ userHash: 'user-hash' });

    expect(getFilter('visitor')).toMatchObject({ sessionHash: 'user-hash' });
    expect(deletions).toHaveLength(1);
    expect(deletions[0]?.sessionHash).not.toBe('user-hash');
  });

  it('stores the attributes of the user on their visits, not on the counters', async () => {
    const session = { age: '25-34' };
    await ingest({ userHash: 'user-hash', session });

    expect(writes.visitor?.[0]?.updateOne.update.$set).toEqual({
      isSignedIn: true,
      session,
    });
    expect(recordJourney.mock.calls.at(-1)?.at(-1)).toMatchObject({
      visitor: { isSignedIn: true, session },
    });
    expect(writes.live?.[0]?.updateOne.update.$set).toMatchObject({ session });
    expect(JSON.stringify(writes.rollup)).not.toContain('25-34');
  });

  it('stores the domain on the visitors and the visits, not on the counters', async () => {
    await ingest({ domain: 'example.cn' });

    expect(writes.visitor?.[0]?.updateOne.update.$addToSet).toEqual({
      domain: 'example.cn',
    });
    expect(recordJourney.mock.calls.at(-1)?.at(-1)).toMatchObject({
      domain: 'example.cn',
    });
    expect(writes.live?.[0]?.updateOne.update.$setOnInsert).toMatchObject({
      domain: 'example.cn',
    });
    expect(JSON.stringify(writes.rollup)).not.toContain('example.cn');
  });

  it('stores the device on the visitors, trait by trait', async () => {
    await ingest({ device: { deviceType: 'mobile', browser: 'Safari' } });

    // The screen of an earlier batch must not be erased
    const deviceFields = {
      'device.deviceType': 'mobile',
      'device.browser': 'Safari',
    };
    expect(writes.visitor?.[0]?.updateOne.update.$set).toEqual(deviceFields);
    expect(writes.live?.[0]?.updateOne.update.$set).toEqual(deviceFields);
    expect(JSON.stringify(writes.rollup)).not.toContain('Safari');
    expect(recordJourney.mock.calls.at(-1)?.at(-1)).toMatchObject({
      visitor: {},
    });
  });

  it('keeps the team out of the experiments', async () => {
    await ingest({ profile: 'team' });

    expect(recordExperimentActivity).not.toHaveBeenCalled();
    expect(writes.rollup).toHaveLength(1);

    await ingest();
    expect(recordExperimentActivity).toHaveBeenCalledTimes(1);
    expect(writes.rollup).toHaveLength(2);
  });
});

describe('getVisitorAttributes', () => {
  it('lists the attributes of the team too', async () => {
    await getVisitorAttributes(projectId);

    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ projectId });
    expect(matches[0]).not.toHaveProperty('profile');
  });
});

describe('getAudience', () => {
  const ranges = ['live', '24h', '30d'] as const;

  it('leaves the team out of every counter by default', async () => {
    for (const range of ranges) await getAudience(projectId, range);

    expect(matches.length).toBeGreaterThan(0);
    for (const match of matches) {
      expect(match).toMatchObject({ projectId, profile: { $ne: 'team' } });
    }
  });

  it('reports the devices of every range, in a fixed order', async () => {
    deviceRows.push(
      { name: 'browser', rows: [{ key: 'Chrome', users: 3, views: 0 }] },
      { name: 'deviceType', rows: [{ key: 'mobile', users: 2, views: 0 }] }
    );

    for (const range of ranges) {
      const { byDevice } = await getAudience(projectId, range);
      expect(byDevice?.map(({ name }) => name)).toEqual([
        'deviceType',
        'browser',
      ]);
    }
  });

  it('limits every counter to the selected profile', async () => {
    for (const range of ranges) {
      await getAudience(projectId, range, { team: 'only' });
    }
    expect(matches.length).toBeGreaterThan(0);
    for (const match of matches) expect(match.profile).toBe('team');
  });

  it('reads the visits, not the counters, to filter by attribute', async () => {
    const now = new Date();
    visits.push({
      steps: [
        { type: 'page', value: '/', locale: 'fr', at: now },
        { type: 'goal', value: 'signup', locale: 'fr', at: now },
        { type: 'page', value: '/pricing', locale: 'fr', at: now },
      ],
    });
    const condition = { isSignedIn: true, 'session.plan': { $in: ['pro'] } };
    const filter = { attributes: [{ name: 'plan', values: ['pro'] }] };

    for (const range of ['24h', '30d'] as const) {
      matches.length = 0;
      const audience = await getAudience(projectId, range, filter);

      expect(audience.viewsInRange).toBe(2);
      for (const match of matches) expect(match).toMatchObject(condition);
      // Page view counters hold a type or a slot
      for (const match of matches) {
        expect(match).not.toHaveProperty('type');
        expect(match).not.toHaveProperty('slot');
      }
    }

    const flow = await getPageFlow(projectId, '30d', '/', filter);
    expect(flow.links).toHaveLength(1);
  });

  it('keeps the counters to filter by language', async () => {
    for (const range of ranges) {
      await getAudience(projectId, range, { locales: ['fr'] });
    }

    expect(matches.length).toBeGreaterThan(0);
    for (const match of matches) {
      expect(match.locale).toEqual({ $in: ['fr'] });
      expect(match).not.toHaveProperty(['steps.locale']);
    }
  });

  it('reads the pages of the visits in the selected languages', async () => {
    const at = new Date();
    visits.push({
      steps: [
        { type: 'page', value: '/', locale: 'en', at },
        { type: 'page', value: '/', locale: 'fr', at },
        { type: 'page', value: '/pricing', locale: 'fr', at },
      ],
    });
    const locales = ['fr'];
    const flow = await getPageFlow(projectId, '30d', '/fr', { locales });

    expect(flow.startUrl).toBe('/fr');
    expect(flow.steps[0]).toEqual([{ url: '/', value: 1, exits: 0 }]);
    expect(flow.links).toHaveLength(1);

    const audience = await getAudience(projectId, '30d', {
      identity: 'signedIn',
      locales,
    });
    expect(audience.viewsInRange).toBe(2);
    expect(audience.byLocale.map(({ key }) => key)).toEqual(['fr']);
  });

  it('reads the visits to filter by domain', async () => {
    const at = new Date();
    visits.push({
      steps: [
        { type: 'page', value: '/', locale: 'en', domain: 'example.com', at },
        { type: 'page', value: '/', locale: 'zh', domain: 'example.cn', at },
        { type: 'page', value: '/', locale: 'zh', at },
      ],
    });
    const audience = await getAudience(projectId, '30d', {
      domains: ['example.cn'],
    });

    expect(audience.viewsInRange).toBe(1);
    expect(matches).toContainEqual(
      expect.objectContaining({ 'steps.domain': { $in: ['example.cn'] } })
    );
    // The counters do not know the domains
    for (const match of matches) expect(match).not.toHaveProperty('type');
  });
});
