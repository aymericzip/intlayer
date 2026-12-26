import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

const getDictionaryById = vi.fn();
const createDictionary = vi.fn();
const updateDictionaryById = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@controllers/eventListener.controller', () => ({
  sendDictionaryUpdate: vi.fn(),
}));
vi.mock('@services/dictionary.service', () => ({
  getDictionaryById,
  createDictionary,
  updateDictionaryById,
  incrementVersion: () => 'v2',
}));
vi.mock('@services/project.service', () => ({
  getProjectById: async () => ({}),
  findProjects: async () => [],
}));
vi.mock('@services/sourceSync/sourceSyncQueue', () => ({
  scheduleDictionarySourceSync: async () => false,
}));
vi.mock('@services/translationQueue.service', () => ({}));
vi.mock('@services/webhook.service', () => ({ triggerAll: vi.fn() }));
vi.mock('@utils/redis/connectRedis', () => ({
  isRedisEnabled: () => false,
  isRedisReady: () => false,
}));
vi.mock('@utils/mapper/dictionary', () => ({
  mapDictionaryToAPI: (dictionary: object) => dictionary,
}));

const { pushDictionaries, updateDictionary } =
  await import('./dictionary.controller');

const content = { title: { $t: { en: 'Home', fr: 'Acceuil', es: 'Inicio' } } };
const storedDictionary = {
  id: 'home-id',
  key: 'home',
  title: 'Home page',
  creatorId: 'creator',
  projectIds: ['project'],
  environmentId: null,
  content: new Map([['v1', { content }]]),
};

const translate = (translations: Record<string, string>) => ({
  title: { $t: { ...content.title.$t, ...translations } },
});

/** Session of a member limited to French, or of a reviewer. */
const createSession = (role: 'member' | 'reviewer') => ({
  user: { id: 'user', email: 'user@example.com' },
  organization: { id: 'organization', membersIds: ['user'], adminsIds: [] },
  project: {
    id: 'project',
    organizationId: 'organization',
    adminsIds: [],
    membersIds: role === 'member' ? ['user'] : [],
    viewersIds: role === 'reviewer' ? ['user'] : [],
    configuration: { internationalization: { defaultLocale: 'en' } },
  },
  roles: ['user', 'org_user', `project_${role === 'member' ? 'user' : role}`],
  permissions: ['dictionary:read', 'dictionary:write'],
  allowedLocales: role === 'member' ? ['fr'] : null,
});

type Handler = typeof pushDictionaries | typeof updateDictionary;

/** Calls a handler, and returns the answered error code and data. */
const call = async (
  handler: Handler,
  role: 'member' | 'reviewer',
  request: object
) => {
  const reply = {
    code: vi.fn().mockReturnThis(),
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  };

  await handler(
    { session: createSession(role), ...request } as never,
    reply as unknown as FastifyReply
  );

  const response = reply.send.mock.calls[0]?.[0];

  return { data: response?.data, code: response?.error?.code };
};

const push = (role: 'member' | 'reviewer', dictionary: object) =>
  call(pushDictionaries, role, { body: { dictionaries: [dictionary] } });

beforeEach(() => {
  vi.clearAllMocks();
  getDictionaryById.mockResolvedValue(storedDictionary);
  updateDictionaryById.mockImplementation(
    async (id: string, update: object) => ({ id, ...update })
  );
});

describe('writes of a member limited to translations', () => {
  it.each(['member', 'reviewer'] as const)(
    'saves the allowed translations of a %s only',
    async (role) => {
      const { data } = await push(role, {
        id: 'home-id',
        key: 'home',
        content: translate({ fr: 'Accueil' }),
        creatorId: 'user',
        sourceSync: 'forged',
      });

      expect(data.updatedDictionaries).toHaveLength(1);
      // Stored ids sent back would be refused by the validation of the service
      expect(Object.keys(updateDictionaryById.mock.calls[0]?.[1])).toEqual([
        'content',
      ]);
    }
  );

  it.each([
    ['another locale', 'member', { content: translate({ es: 'Casa' }) }],
    ['the source locale', 'reviewer', { content: translate({ en: 'Hi' }) }],
    ['the structure', 'reviewer', { content: { ...content, extra: 'x' } }],
    ['the metadata', 'member', { content, title: 'New title' }],
  ] as const)('refuses to change %s', async (_name, role, change) => {
    const { code } = await push(role, {
      id: 'home-id',
      key: 'home',
      ...change,
    });

    expect(code).toBe('PERMISSION_DENIED');
    expect(updateDictionaryById).not.toHaveBeenCalled();
  });

  it('refuses a new dictionary', async () => {
    const { code } = await push('member', { key: 'new', content });

    expect(code).toBe('PERMISSION_DENIED');
    expect(createDictionary).not.toHaveBeenCalled();
  });

  it('applies the same rules to an update by id', async () => {
    const update = (body: object) =>
      call(updateDictionary, 'reviewer', {
        params: { dictionaryId: 'home-id' },
        body,
      });

    expect((await update({ content: translate({ en: 'Hi' }) })).code).toBe(
      'PERMISSION_DENIED'
    );
    expect((await update({ title: 'New title' })).code).toBe(
      'PERMISSION_DENIED'
    );
    expect(updateDictionaryById).not.toHaveBeenCalled();
  });
});
