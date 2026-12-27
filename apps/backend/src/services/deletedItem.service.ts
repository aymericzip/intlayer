import type { UndoAPI } from '@intlayer/backend-contract/responseData';
import {
  DeletedItemDocumentModel,
  DeletedItemModel,
} from '@schemas/deletedItem.schema';
import { GenericError } from '@utils/errors';
import { mongo, Types } from 'mongoose';
import type {
  DeletedItem,
  DeletedItemDocuments,
  DeletedItemKind,
} from '@/types/deletedItem.types';
import type { Session } from '@/types/session.types';

/** Time during which a deletion can be undone. */
const UNDO_PERIOD_MS = 10 * 60 * 1000;

/** Largest copy of one document: MongoDB stores 16 MB, its wrapper included. */
const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024;

/** Largest copy of a deletion. Beyond, it cannot be undone. */
const MAX_DELETION_BYTES = 64 * 1024 * 1024;

/**
 * Whether the deletions of a session can be undone: those of a browser only.
 * The CLI and the applications using an access key have no undo button, and
 * their deletions are too frequent to be copied.
 */
const canUndoDeletions = (session: Session | null | undefined): boolean =>
  session?.authType === 'session' &&
  !session.session?.isCliSession &&
  Boolean(session.user);

const toObjectId = (
  id: { toString: () => string } | null | undefined
): Types.ObjectId | null => (id ? new Types.ObjectId(String(id)) : null);

const isTooLarge = (documents: object[]): boolean => {
  let totalBytes = 0;

  return documents.some((document) => {
    const sizeBytes = mongo.BSON.calculateObjectSize(document);

    totalBytes += sizeBytes;

    return sizeBytes > MAX_DOCUMENT_BYTES || totalBytes > MAX_DELETION_BYTES;
  });
};

/**
 * Copies documents about to be deleted, so that the deletion can be undone.
 * Call it before deleting: when the copy fails, nothing must be deleted.
 *
 * @param session - Session of the request.
 * @param kind - Kind of the deleted elements.
 * @param loadDocuments - Reads the documents as stored. Not called when the
 * deletion cannot be undone.
 * @param transaction - Transaction of the deletion.
 * @returns What the client needs to undo the deletion, `undefined` when it
 * cannot be.
 */
export const saveDeletedItem = async <Kind extends DeletedItemKind>(
  session: Session | null | undefined,
  kind: Kind,
  loadDocuments: () =>
    | DeletedItemDocuments[Kind][]
    | Promise<DeletedItemDocuments[Kind][]>,
  transaction?: mongo.ClientSession
): Promise<UndoAPI | undefined> => {
  if (!session || !canUndoDeletions(session)) return undefined;

  const documents = await loadDocuments();

  if (documents.length === 0 || isTooLarge(documents)) return undefined;

  const deletedItemId = new Types.ObjectId();
  const expiresAt = new Date(Date.now() + UNDO_PERIOD_MS);

  // Native driver: Mongoose would cast the documents and drop empty objects
  await DeletedItemDocumentModel.collection.insertMany(
    documents.map((document, position) => ({
      deletedItemId,
      position,
      document,
      expiresAt,
    })),
    { session: transaction }
  );
  await DeletedItemModel.create(
    [
      {
        _id: deletedItemId,
        kind,
        userId: toObjectId(session.user.id),
        organizationId: toObjectId(session.organization?.id),
        projectId: toObjectId(session.project?.id),
        expiresAt,
      },
    ],
    { session: transaction }
  );

  return {
    id: deletedItemId.toHexString(),
    expiresAt: expiresAt.toISOString(),
  };
};

/** Deletion of a user, that no restoration took yet. */
const getAvailableFilter = (
  deletedItemId: string,
  userId: Types.ObjectId | string
) => ({
  _id: deletedItemId,
  userId: String(userId),
  claimedAt: null,
  // The TTL index of MongoDB only runs every minute
  expiresAt: { $gt: new Date() },
});

/**
 * Reads a deletion that can still be undone.
 *
 * @throws GenericError `DELETED_ITEM_NOT_FOUND` when it expired, was already
 * undone, or was made by another user.
 */
export const getDeletedItem = async (
  deletedItemId: string,
  userId: Types.ObjectId | string
): Promise<DeletedItem> => {
  const deletedItem = await DeletedItemModel.findOne(
    getAvailableFilter(deletedItemId, userId)
  ).lean<DeletedItem>();

  if (!deletedItem) {
    throw new GenericError('DELETED_ITEM_NOT_FOUND', { deletedItemId });
  }

  return deletedItem;
};

/** Reads the copies of a deletion, in their order. */
export const getDeletedDocuments = async <Kind extends DeletedItemKind>(
  deletedItemId: string,
  _kind: Kind
): Promise<DeletedItemDocuments[Kind][]> => {
  const copies = await DeletedItemDocumentModel.collection
    .find({ deletedItemId: new Types.ObjectId(deletedItemId) })
    .sort({ position: 1 })
    .toArray();

  return copies.map((copy) => copy.document as DeletedItemDocuments[Kind]);
};

/**
 * Runs a restoration once: a second click finds the deletion already taken.
 * The copies are erased when it succeeds, and kept when it fails so that the
 * user can retry.
 *
 * @throws GenericError `DELETED_ITEM_NOT_FOUND` when it is already taken.
 */
export const consumeDeletedItem = async (
  deletedItemId: string,
  userId: Types.ObjectId | string,
  restore: () => Promise<void>
): Promise<void> => {
  const { modifiedCount } = await DeletedItemModel.updateOne(
    getAvailableFilter(deletedItemId, userId),
    { $set: { claimedAt: new Date() } }
  );

  if (modifiedCount === 0) {
    throw new GenericError('DELETED_ITEM_NOT_FOUND', { deletedItemId });
  }

  try {
    await restore();
  } catch (error) {
    await DeletedItemModel.updateOne(
      { _id: deletedItemId },
      { $set: { claimedAt: null } }
    );
    throw error;
  }

  await Promise.all([
    DeletedItemModel.deleteOne({ _id: deletedItemId }),
    DeletedItemDocumentModel.deleteMany({ deletedItemId }),
  ]);
};
