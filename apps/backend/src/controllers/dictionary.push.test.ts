import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { GenericError } from '@utils/errors';
import type { FastifyReply } from 'fastify';

const getDictionaryById = vi.fn();
const updateDictionaryById = vi.fn();
const createDictionary = vi.fn();
const findDeclaredDictionary = vi.fn();
const triggerAll = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@controllers/eventListener.controller', () => ({
  sendDictionaryUpdate: vi.fn(),
}));
vi.mock('@services/dictionary.service', () => ({
  getDictionaryById,
  updateDictionaryById,
  createDictionary,
  findDeclaredDictionary,
  incrementVersion: () => 'v2',
}));
vi.mock('@services/project.service', () => ({
  getProjectById: async () => ({}),
}));
vi.mock('@services/sourceSync/sourceSyncQueue', () => ({}));
vi.mock('@services/translationQueue.service', () => ({}));
vi.mock('@services/webhook.service', () => ({ triggerAll }));
vi.mock('@utils/redis/connectRedis', () => ({
  isRedisEnabled: () => false,
  isRedisReady: () => false,
}));
vi.mock('@utils/mapper/dictionary', () => ({
  mapDictionaryToAPI: (dictionary: object) => dictionary,
}));
vi.mock('@utils/permissions', () => ({ hasPermission: () => () => true }));

const { pushDictionaries } = await import('./dictionary.controller');

const content = { title: { $t: { en: 'Home' } } };
const storedDictionary = {
  id: 'home-id',
  key: 'home',
  title: 'Home page',
  description: 'Edited in the Studio',
  tags: ['marketing'],
  filePath: 'src/home.content.ts',
  projectIds: ['project'],
  environmentId: null,
  content: new Map([['v1', { content }]]),
};

/** Pushes dictionaries, and returns the data of the response. */
const push = async (dictionaries: object[]) => {
  const reply = { code: vi.fn().mockReturnThis(), send: vi.fn() };

  await pushDictionaries(
    {
      session: {
        project: { id: 'project' },
        user: { id: 'user' },
        roles: ['project_admin'],
      },
      body: { dictionaries },
    } as unknown as Parameters<typeof pushDictionaries>[0],
    reply as unknown as FastifyReply
  );

  return reply.send.mock.calls[0]?.[0].data;
};

beforeEach(() => {
  triggerAll.mockReset();
  findDeclaredDictionary.mockReset().mockResolvedValue(null);
  createDictionary
    .mockReset()
    .mockImplementation(async (dictionary: object) => ({
      id: 'new-id',
      ...dictionary,
    }));
  getDictionaryById.mockReset().mockImplementation(async (id: string) => {
    if (id !== 'home-id') throw new GenericError('DICTIONARY_NOT_FOUND');
    return storedDictionary;
  });
  updateDictionaryById
    .mockReset()
    .mockImplementation(async (id: string, update: object) => ({
      id,
      ...update,
    }));
});

describe('pushDictionaries', () => {
  it('is up to date when the fields left out are the only difference', async () => {
    const result = await push([{ id: 'home-id', key: 'home', content }]);

    expect(result.upToDateDictionaries).toHaveLength(1);
    expect(updateDictionaryById).not.toHaveBeenCalled();
    expect(triggerAll).not.toHaveBeenCalled();
  });

  it('clears a stored field sent as null, once', async () => {
    const cleared = { id: 'home-id', key: 'home', content, variant: null };
    expect((await push([cleared])).upToDateDictionaries).toHaveLength(1);

    getDictionaryById.mockResolvedValue({ ...storedDictionary, variant: 'a' });
    expect((await push([cleared])).updatedDictionaries).toHaveLength(1);
  });

  it('updates a dictionary whose sent field changed', async () => {
    const result = await push([
      { id: 'home-id', key: 'home', content, title: 'Welcome' },
    ]);

    expect(result.updatedDictionaries).toHaveLength(1);
  });

  it('reports a deleted dictionary and pushes the others', async () => {
    const result = await push([
      { id: 'deleted-id', key: 'old', content },
      { id: 'home-id', key: 'home', content, title: 'Welcome' },
    ]);

    expect(result.error).toMatchObject([{ id: 'deleted-id', key: 'old' }]);
    expect(result.updatedDictionaries).toHaveLength(1);
  });

  describe('without id, as message files hold none', () => {
    const declaration = {
      key: 'home',
      locale: 'fr',
      filePath: 'messages/fr.json',
      localId: 'home::local::messages/fr.json',
    };

    it('updates the dictionary pushed from the same declaration', async () => {
      findDeclaredDictionary.mockResolvedValue(storedDictionary);

      const result = await push([
        { ...declaration, content: { title: 'Accueil' } },
      ]);

      expect(findDeclaredDictionary).toHaveBeenCalledWith(
        expect.objectContaining({
          key: 'home',
          locale: 'fr',
          filePath: 'messages/fr.json',
        }),
        'project',
        null
      );
      expect(result.updatedDictionaries).toMatchObject([
        { id: 'home-id', localId: declaration.localId },
      ]);
      expect(createDictionary).not.toHaveBeenCalled();
    });

    it('creates a dictionary that was never pushed', async () => {
      const result = await push([
        { ...declaration, content: { title: 'Accueil' } },
      ]);

      expect(result.newDictionaries).toHaveLength(1);
      expect(updateDictionaryById).not.toHaveBeenCalled();
    });
  });
});
