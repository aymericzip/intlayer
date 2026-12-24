import { beforeEach, describe, expect, it, vi } from 'bun:test';

type StoredRecord = Record<string, unknown>;

const { store, filters, organization } = vi.hoisted(() => ({
  store: {} as Record<string, StoredRecord[]>,
  filters: {} as Record<string, StoredRecord>,
  organization: {
    id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
    membersIds: ['111111111111111111111111'],
    adminsIds: ['111111111111111111111111'],
  },
}));

/** Model answering the records of the store, whatever the filter. */
const createModelMock = (name: string) => {
  const getRecords = (): StoredRecord[] => store[name] ?? [];
  const createQuery = (filter: StoredRecord) => {
    filters[name] = filter;
    return Object.assign(Promise.resolve(getRecords()), {
      lean: async () => getRecords(),
    });
  };

  return {
    collection: {
      find: (filter: StoredRecord) => {
        filters[name] = filter;
        return { toArray: async () => getRecords() };
      },
    },
    find: createQuery,
    findOne: () => ({ lean: async () => getRecords()[0] ?? null }),
    aggregate: async () => getRecords(),
    distinct: async () => getRecords().map(({ userId }) => userId),
    countDocuments: async () => getRecords().length,
  };
};

vi.mock('@schemas/aiCreditUsage.schema', () => ({
  AICreditUsageModel: createModelMock('aiCalls'),
}));
vi.mock('@schemas/asset.schema', () => ({
  AssetModel: createModelMock('assets'),
}));
vi.mock('@schemas/cliSessionToken.schema', () => ({
  CliSessionTokenModel: createModelMock('cliTokens'),
}));
vi.mock('@schemas/databaseTable.schema', () => ({
  DatabaseTableModel: createModelMock('tables'),
}));
vi.mock('@schemas/dictionary.schema', () => ({
  DictionaryModel: createModelMock('dictionaries'),
}));
vi.mock('@schemas/discussion.schema', () => ({
  DiscussionModel: createModelMock('discussions'),
}));
vi.mock('@schemas/experiment.schema', () => ({
  ExperimentModel: createModelMock('experiments'),
}));
vi.mock('@schemas/flag.schema', () => ({
  FlagModel: createModelMock('flags'),
}));
vi.mock('@schemas/oAuth2.schema', () => ({
  OAuth2AccessTokenModel: createModelMock('accessTokens'),
}));
vi.mock('@schemas/project.schema', () => ({
  ProjectModel: createModelMock('projects'),
}));
vi.mock('@schemas/session.schema', () => ({
  SessionModel: createModelMock('sessions'),
}));
vi.mock('@schemas/tag.schema', () => ({ TagModel: createModelMock('tags') }));
vi.mock('@schemas/user.schema', () => ({
  UserModel: createModelMock('users'),
}));
vi.mock('@services/organization.service', () => ({
  getOrganizationById: async () => organization,
}));
vi.mock('@services/project.service', () => ({
  getProjectById: async () => store.projects?.[0],
}));

const { getOrganizationActivity, getProjectActivity } =
  await import('./workspaceActivity.service');

const memberId = organization.membersIds[0]!;
const projectId = 'bbbbbbbbbbbbbbbbbbbbbbbb';

/** Date the given number of days ago. */
const daysAgo = (dayCount: number): Date =>
  new Date(Date.now() - dayCount * 24 * 60 * 60 * 1000);

describe('workspace activity', () => {
  beforeEach(() => {
    for (const name of Object.keys(store)) store[name] = [];
    store.projects = [
      {
        id: projectId,
        name: 'Shop',
        organizationId: organization.id,
        createdAt: daysAgo(100),
        updatedAt: daysAgo(100),
        oAuth2Access: [{ clientId: 'client', name: 'CI key' }],
      },
    ];
  });

  it('names the project and the author of a creation', async () => {
    const createdAt = daysAgo(1);
    store.flags = [
      {
        key: 'beta',
        projectId,
        creatorId: memberId,
        createdAt,
        updatedAt: createdAt,
      },
    ];
    store.users = [{ _id: memberId, name: 'Ada', email: 'ada@example.org' }];

    const { events, lastActiveAt } = await getOrganizationActivity(
      organization.id
    );

    expect(events[0]).toEqual({
      type: 'flag',
      action: 'created',
      date: createdAt,
      label: 'beta',
      projectName: 'Shop',
      userName: 'Ada',
    });
    expect(lastActiveAt).toEqual(createdAt);
  });

  it('gives no author to an update, nor to a record without creation date', async () => {
    store.dictionaries = [
      {
        key: 'home',
        projectIds: [projectId],
        creatorId: memberId,
        createdAt: daysAgo(50),
        updatedAt: daysAgo(2),
      },
      {
        key: 'legacy',
        projectIds: [projectId],
        creatorId: memberId,
        updatedAt: daysAgo(3),
      },
    ];

    const { events } = await getOrganizationActivity(organization.id);
    const dictionaryEvents = events.filter(({ type }) => type === 'dictionary');

    expect(dictionaryEvents.map(({ action }) => action)).toEqual([
      'updated',
      'updated',
    ]);
    expect(dictionaryEvents[0]?.userName).toBeUndefined();
  });

  it('counts the members seen in the last 30 days', async () => {
    store.sessions = [
      { userId: memberId, createdAt: daysAgo(40), updatedAt: daysAgo(1) },
      { userId: memberId, createdAt: daysAgo(3), updatedAt: daysAgo(3) },
    ];
    // A call of someone who is not a member
    store.aiCalls = [
      { userId: '999999999999999999999999', createdAt: daysAgo(5) },
    ];

    const activity = await getOrganizationActivity(organization.id);

    expect(activity.activeMemberCount).toBe(1);
    expect(activity.aiRequestCount).toBe(1);
    expect(filters.sessions).toHaveProperty('activeOrganizationId');
  });

  it('reads the sessions and access keys of a single project', async () => {
    const usedAt = daysAgo(1);
    store.accessTokens = [{ _id: 'client', date: usedAt }];

    const activity = await getProjectActivity(projectId);

    expect(filters.sessions).toHaveProperty('activeProjectId');
    expect(activity.events[0]).toMatchObject({
      type: 'accessKey',
      label: 'CI key',
      date: usedAt,
    });
  });
});
