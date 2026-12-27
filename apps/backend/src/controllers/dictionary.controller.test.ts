import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { sendDictionaryUpdate } from '@controllers/eventListener.controller';
import { deleteDictionariesByIds } from '@services/dictionary.service';
import { hasPermission } from '@utils/permissions';
import type { FastifyReply } from 'fastify';
import { deleteDictionaries } from './dictionary.controller';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@controllers/eventListener.controller', () => ({
  sendDictionaryUpdate: vi.fn(),
}));
vi.mock('@services/dictionary.service', () => ({
  deleteDictionariesByIds: vi.fn(),
}));
vi.mock('@services/project.service', () => ({}));
vi.mock('@services/sourceSync/sourceSyncQueue', () => ({
  scheduleDictionarySourceSync: vi.fn(),
}));
vi.mock('@services/translationQueue.service', () => ({
  addTranslationJob: vi.fn(),
}));
vi.mock('@services/webhook.service', () => ({ triggerAll: vi.fn() }));
vi.mock('@utils/redis/connectRedis', () => ({
  isRedisEnabled: () => false,
  isRedisReady: () => false,
}));
vi.mock('@utils/mapper/dictionary', () => ({
  mapDictionaryToAPI: (dictionary: { _id: string; key: string }) => ({
    id: dictionary._id,
    key: dictionary.key,
  }),
}));
vi.mock('@utils/permissions', () => ({
  hasPermission: vi.fn(() => () => true),
}));

type DeleteDictionariesRequest = Parameters<typeof deleteDictionaries>[0];

/** Calls the controller with a project session and the given ids. */
const requestDeletion = async (
  dictionaryIds: string[],
  project: { id: string } | null = { id: 'project' }
) => {
  const request = {
    session: { project: project ?? undefined, roles: ['project_admin'] },
    body: { dictionaryIds },
  } as unknown as DeleteDictionariesRequest;
  const reply = { code: vi.fn().mockReturnThis(), send: vi.fn() };

  await deleteDictionaries(request, reply as unknown as FastifyReply);

  return reply;
};

describe('deleteDictionaries', () => {
  beforeEach(() => vi.clearAllMocks());

  it('deletes the unique ids of the session project in one call', async () => {
    vi.mocked(deleteDictionariesByIds).mockResolvedValue([
      { _id: 'first', key: 'first-key' },
      { _id: 'second', key: 'second-key' },
    ] as unknown as Awaited<ReturnType<typeof deleteDictionariesByIds>>);

    const reply = await requestDeletion(['first', 'second', 'first']);

    expect(deleteDictionariesByIds).toHaveBeenCalledExactlyOnceWith(
      ['first', 'second'],
      'project',
      {},
      expect.any(Function)
    );
    expect(sendDictionaryUpdate).toHaveBeenCalledExactlyOnceWith([
      { dictionary: { id: 'first', key: 'first-key' }, status: 'DELETED' },
      { dictionary: { id: 'second', key: 'second-key' }, status: 'DELETED' },
    ]);
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: { deletedIds: ['first', 'second'] },
      })
    );
  });

  it('succeeds without event when every id is already deleted', async () => {
    vi.mocked(deleteDictionariesByIds).mockResolvedValue([]);

    const reply = await requestDeletion(['gone']);

    expect(sendDictionaryUpdate).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: { deletedIds: [] } })
    );
  });

  it('deletes nothing without the dictionary:admin permission', async () => {
    vi.mocked(hasPermission).mockReturnValueOnce(() => false);

    const reply = await requestDeletion(['first']);

    expect(deleteDictionariesByIds).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  it('deletes nothing without a project in session', async () => {
    const reply = await requestDeletion(['first'], null);

    expect(deleteDictionariesByIds).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });
});
