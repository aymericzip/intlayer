import { ObjectId } from 'mongodb';
import type { ReviewerMessageAPI } from '#/types/reviewer';
import { getMessageCollection } from './database';
import type { MessageDocument } from './types';

export const toMessageAPI = (message: MessageDocument): ReviewerMessageAPI => ({
  id: message._id.toHexString(),
  missionId: message.missionId.toHexString(),
  senderId: message.senderId,
  content: message.content,
  readAt: message.readAt?.toISOString(),
  createdAt: message.createdAt.toISOString(),
  updatedAt: message.updatedAt.toISOString(),
});

export const createMessage = async (
  missionId: ObjectId,
  senderId: string,
  content: string
): Promise<MessageDocument> => {
  const now = new Date();
  const message: MessageDocument = {
    _id: new ObjectId(),
    missionId,
    senderId,
    content,
    createdAt: now,
    updatedAt: now,
  };

  await (await getMessageCollection()).insertOne(message);

  return message;
};

/** The latest `limit` messages of a mission, oldest first. */
export const findMessages = async (
  missionId: ObjectId,
  limit = 100
): Promise<MessageDocument[]> => {
  const latestMessages = await (
    await getMessageCollection()
  )
    .find({ missionId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .toArray();

  return latestMessages.reverse();
};

/** Messages of a mission sent after the given one, oldest first. */
export const findMessagesAfter = async (
  missionId: ObjectId,
  afterMessageId: ObjectId
): Promise<MessageDocument[]> =>
  (await getMessageCollection())
    .find({ missionId, _id: { $gt: afterMessageId } })
    .sort({ _id: 1 })
    .toArray();

/** Id of the latest message of a mission, if any. */
export const findLatestMessageId = async (
  missionId: ObjectId
): Promise<ObjectId | undefined> => {
  const [latestMessage] = await (
    await getMessageCollection()
  )
    .find({ missionId }, { projection: { _id: 1 } })
    .sort({ _id: -1 })
    .limit(1)
    .toArray();

  return latestMessage?._id;
};

/** Marks as read the messages the other participant sent. */
export const markMessagesRead = async (
  missionId: ObjectId,
  readerId: string
): Promise<void> => {
  await (
    await getMessageCollection()
  ).updateMany(
    { missionId, senderId: { $ne: readerId }, readAt: { $exists: false } },
    { $set: { readAt: new Date() } }
  );
};
