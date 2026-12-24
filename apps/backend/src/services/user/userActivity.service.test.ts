import { beforeEach, describe, expect, it, vi } from 'bun:test';

const { records, sessionFind } = vi.hoisted(() => ({
  records: {
    sessions: [] as object[],
    cliTokens: [] as object[],
    projects: [] as object[],
    dictionaries: [] as object[],
    discussions: [] as object[],
  },
  sessionFind: vi.fn(),
}));

const createModelMock = (getRecords: () => object[]) => ({
  find: () => ({ lean: async () => getRecords() }),
  countDocuments: async () => getRecords().length,
});

vi.mock('@schemas/session.schema', () => ({
  SessionModel: { collection: { find: sessionFind } },
}));
vi.mock('@schemas/cliSessionToken.schema', () => ({
  CliSessionTokenModel: createModelMock(() => records.cliTokens),
}));
vi.mock('@schemas/project.schema', () => ({
  ProjectModel: createModelMock(() => records.projects),
}));
vi.mock('@schemas/dictionary.schema', () => ({
  DictionaryModel: createModelMock(() => records.dictionaries),
}));
vi.mock('@schemas/discussion.schema', () => ({
  DiscussionModel: createModelMock(() => records.discussions),
}));

const { getUserActivity } = await import('./userActivity.service');

const userId = '0123456789abcdef01234567';

describe('getUserActivity', () => {
  beforeEach(() => {
    records.sessions = [];
    records.cliTokens = [];
    records.projects = [];
    records.dictionaries = [];
    records.discussions = [];
    sessionFind.mockImplementation(() => ({
      toArray: async () => records.sessions,
    }));
  });

  it('reports no activity without any trace', async () => {
    expect(await getUserActivity(userId)).toEqual({
      lastActiveAt: null,
      activeSessionCount: 0,
      projectCount: 0,
      dictionaryCount: 0,
      discussionCount: 0,
      events: [],
    });
  });

  it('takes the last refresh of a session as the last activity', async () => {
    records.sessions = [
      {
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-03-01'),
        expiresAt: new Date('2999-01-01'),
      },
      {
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-02'),
        expiresAt: new Date('2025-02-01'),
      },
    ];
    records.dictionaries = [{ key: 'home', createdAt: new Date('2026-02-01') }];

    const activity = await getUserActivity(userId);

    expect(activity.lastActiveAt).toEqual(new Date('2026-03-01'));
    expect(activity.activeSessionCount).toBe(1);
    expect(activity.events.map(({ type }) => type)).toEqual([
      'dictionary',
      'signIn',
      'signIn',
    ]);
    expect(activity.events[0]?.label).toBe('home');
  });

  it('returns the ten latest events', async () => {
    records.discussions = Array.from({ length: 10 }, (_, index) => ({
      title: `Discussion ${index}`,
      updatedAt: new Date(2026, 5, index + 1),
    }));
    records.projects = [{ name: 'Old', createdAt: new Date('2020-01-01') }];

    const { events } = await getUserActivity(userId);

    expect(events).toHaveLength(10);
    expect(events.some(({ type }) => type === 'project')).toBe(false);
  });
});
