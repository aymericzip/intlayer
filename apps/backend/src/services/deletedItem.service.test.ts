import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';
import type { Session } from '@/types/session.types';

const insertCopies = vi.fn();
const deleteCopies = vi.fn();
const createItem = vi.fn();
const updateItem = vi.fn();
const deleteItem = vi.fn();

vi.mock('@schemas/deletedItem.schema', () => ({
  DeletedItemModel: {
    create: createItem,
    updateOne: updateItem,
    deleteOne: deleteItem,
  },
  DeletedItemDocumentModel: {
    collection: { insertMany: insertCopies },
    deleteMany: deleteCopies,
  },
}));

const { consumeDeletedItem, saveDeletedItem } =
  await import('./deletedItem.service');

const userId = new Types.ObjectId();
const deletedItemId = new Types.ObjectId().toHexString();
const tag = {
  _id: new Types.ObjectId(),
  key: 'tag',
  projectId: new Types.ObjectId(),
  organizationId: new Types.ObjectId(),
};

const createSession = (overrides: Partial<Session> = {}): Session =>
  ({
    user: { id: userId },
    session: { id: new Types.ObjectId() },
    authType: 'session',
    ...overrides,
  }) as unknown as Session;

beforeEach(() => {
  for (const mock of [insertCopies, deleteCopies, createItem, deleteItem]) {
    mock.mockReset().mockResolvedValue(undefined);
  }
  updateItem.mockReset().mockResolvedValue({ modifiedCount: 1 });
});

describe('saveDeletedItem', () => {
  it('copies the documents of a browser deletion', async () => {
    const undo = await saveDeletedItem(createSession(), 'tag', () => [tag]);

    expect(insertCopies.mock.calls[0]?.[0]).toEqual([
      expect.objectContaining({ position: 0, document: tag }),
    ]);
    expect(createItem.mock.calls[0]?.[0]).toEqual([
      expect.objectContaining({ kind: 'tag', userId }),
    ]);
    expect(undo?.id).toMatch(/^[a-f0-9]{24}$/);
    expect(new Date(undo?.expiresAt ?? 0).getTime()).toBeGreaterThan(
      Date.now()
    );
  });

  it.each([
    ['no session', null],
    ['an access key', createSession({ authType: 'oauth2' })],
    [
      'the CLI',
      createSession({
        session: { isCliSession: true } as unknown as Session['session'],
      }),
    ],
  ])('copies nothing for %s', async (_name, session) => {
    const loadDocuments = vi.fn(() => [tag]);

    expect(
      await saveDeletedItem(session, 'tag', loadDocuments)
    ).toBeUndefined();
    expect(loadDocuments).not.toHaveBeenCalled();
    expect(insertCopies).not.toHaveBeenCalled();
  });

  it('gives up the undo of a document too large to be copied', async () => {
    const largeTag = { ...tag, content: 'a'.repeat(15 * 1024 * 1024) };

    expect(
      await saveDeletedItem(createSession(), 'tag', () => [largeTag])
    ).toBeUndefined();
    expect(insertCopies).not.toHaveBeenCalled();
  });

  it('throws when the copy fails, so that nothing is deleted', async () => {
    insertCopies.mockRejectedValue(new Error('disk full'));

    await expect(
      saveDeletedItem(createSession(), 'tag', () => [tag])
    ).rejects.toThrow('disk full');
  });
});

describe('consumeDeletedItem', () => {
  it('erases the copies once restored', async () => {
    const restore = vi.fn(async () => undefined);

    await consumeDeletedItem(deletedItemId, userId, restore);

    expect(restore).toHaveBeenCalledOnce();
    expect(deleteItem).toHaveBeenCalledOnce();
    expect(deleteCopies).toHaveBeenCalledWith({ deletedItemId });
  });

  it('refuses a deletion already taken', async () => {
    const restore = vi.fn(async () => undefined);
    updateItem.mockResolvedValue({ modifiedCount: 0 });

    await expect(
      consumeDeletedItem(deletedItemId, userId, restore)
    ).rejects.toMatchObject({ errorKey: 'DELETED_ITEM_NOT_FOUND' });
    expect(restore).not.toHaveBeenCalled();
  });

  it('keeps the copies when the restoration fails', async () => {
    await expect(
      consumeDeletedItem(deletedItemId, userId, async () => {
        throw new Error('conflict');
      })
    ).rejects.toThrow('conflict');

    expect(updateItem).toHaveBeenLastCalledWith(
      { _id: deletedItemId },
      { $set: { claimedAt: null } }
    );
    expect(deleteCopies).not.toHaveBeenCalled();
  });
});
