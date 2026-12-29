import { AccountModel } from '@schemas/account.schema';
import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import { OAuth2AccessTokenModel } from '@schemas/oAuth2.schema';
import { SessionModel } from '@schemas/session.schema';
import { UserModel } from '@schemas/user.schema';
import { Types } from 'mongoose';

/** better-auth collections holding a way to sign in, besides `account`. */
const SIGN_IN_COLLECTIONS = ['passkey', 'twoFactor'];

/**
 * Filter on the owner of a better-auth document, for the raw collections:
 * mongoose would drop `userId` where its schema does not declare it, and match
 * every document.
 */
const getOwnerFilter = (userId: string | Types.ObjectId) => ({
  userId: { $in: [new Types.ObjectId(String(userId)), String(userId)] },
});

/**
 * Signs a user out of every browser and CLI. They can sign in again, and
 * their access keys keep working.
 *
 * @param userId - Id of the user.
 * @returns The number of sessions closed.
 */
export const revokeUserSessions = async (
  userId: string | Types.ObjectId
): Promise<number> => {
  const [browserSessions, cliSessions] = await Promise.all([
    SessionModel.collection.deleteMany(getOwnerFilter(userId)),
    CliSessionTokenModel.deleteMany({
      userId: new Types.ObjectId(String(userId)),
    }),
  ]);

  return browserSessions.deletedCount + cliSessions.deletedCount;
};

/**
 * Removes everything a deleted user could still authenticate with: sessions,
 * access key tokens, password, linked providers, passkeys and 2FA.
 *
 * @param userId - Id of the user.
 */
export const deleteUserCredentials = async (
  userId: string | Types.ObjectId
): Promise<void> => {
  const ownerFilter = getOwnerFilter(userId);

  await Promise.all([
    revokeUserSessions(userId),
    OAuth2AccessTokenModel.deleteMany({
      userId: new Types.ObjectId(String(userId)),
    }),
    AccountModel.collection.deleteMany(ownerFilter),
    ...SIGN_IN_COLLECTIONS.map((collectionName) =>
      UserModel.db.collection(collectionName).deleteMany(ownerFilter)
    ),
  ]);
};
