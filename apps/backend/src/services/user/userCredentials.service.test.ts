import { expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const userId = '0123456789abcdef01234567';
/** Filter of each deletion, by collection. */
const deletions: Record<string, unknown> = {};

const createCollection = (name: string) => ({
  deleteMany: async (filter: unknown) => {
    deletions[name] = filter;
    return { deletedCount: 1 };
  },
});

vi.doMock('@schemas/session.schema', () => ({
  SessionModel: { collection: createCollection('sessions') },
}));
vi.doMock('@schemas/account.schema', () => ({
  AccountModel: { collection: createCollection('account') },
}));
vi.doMock('@schemas/cliSessionToken.schema', () => ({
  CliSessionTokenModel: createCollection('cliSessionTokens'),
}));
vi.doMock('@schemas/oAuth2.schema', () => ({
  OAuth2AccessTokenModel: createCollection('oAuth2'),
}));
vi.doMock('@schemas/user.schema', () => ({
  UserModel: { db: { collection: createCollection } },
}));

const { deleteUserCredentials, revokeUserSessions } =
  await import('./userCredentials.service');

it('counts the browser and CLI sessions closed', async () => {
  expect(await revokeUserSessions(userId)).toBe(2);
});

it('deletes every credential, always for this user only', async () => {
  await deleteUserCredentials(userId);

  const objectId = new Types.ObjectId(userId);
  const ownerFilter = { userId: { $in: [objectId, userId] } };

  expect(deletions).toEqual({
    sessions: ownerFilter,
    account: ownerFilter,
    passkey: ownerFilter,
    twoFactor: ownerFilter,
    cliSessionTokens: { userId: objectId },
    oAuth2: { userId: objectId },
  });
});
