import { type Filter, ObjectId } from 'mongodb';
import type {
  MissionEstimate,
  MissionStatus,
  TranslationMissionAPI,
} from '#/types/reviewer';
import { getMissionCollection } from './database';
import type { MissionDocument, SessionUser } from './types';

/** Translation pace the estimates assume. */
const WORDS_PER_HOUR = 300;

/** Role of the caller relative to a mission. */
export type MissionParticipantRole = 'client' | 'reviewer';

/**
 * Allowed mission status transitions per participant role.
 * Any transition not listed here is rejected.
 */
const MISSION_STATUS_TRANSITIONS: Record<
  MissionParticipantRole,
  Partial<Record<MissionStatus, MissionStatus[]>>
> = {
  reviewer: {
    pending: ['accepted', 'canceled'],
    accepted: ['in_progress', 'canceled'],
    in_progress: ['reviewer_review'],
    reviewer_review: ['client_review'],
  },
  client: {
    pending: ['canceled'],
    accepted: ['canceled'],
    client_review: ['completed', 'reviewer_review'],
  },
};

/**
 * Checks whether the given participant may move a mission from
 * `currentStatus` to `nextStatus`.
 */
export const canUpdateMissionStatus = (
  role: MissionParticipantRole,
  currentStatus: MissionStatus,
  nextStatus: MissionStatus
): boolean =>
  MISSION_STATUS_TRANSITIONS[role][currentStatus]?.includes(nextStatus) ??
  false;

/**
 * Estimates a mission from a word count. Missions without dictionaries (ex:
 * SEO or content review) yield a zero estimate: the scope is then agreed
 * upon in the mission chat.
 */
export const estimateMission = (
  wordCount: number,
  pricePerHour: number
): MissionEstimate => {
  const estimatedHours = wordCount / WORDS_PER_HOUR;

  return {
    wordCount,
    estimatedHours: Math.round(estimatedHours * 100) / 100,
    totalPrice: Math.ceil(estimatedHours * pricePerHour),
    currency: 'usd',
  };
};

/** API shape of a mission: the client's name and e-mail stay internal. */
export const toMissionAPI = (
  mission: MissionDocument
): TranslationMissionAPI => ({
  id: mission._id.toHexString(),
  reviewerId: mission.reviewerId.toHexString(),
  clientUserId: mission.clientUserId,
  projectId: mission.projectId,
  dictionaryIds: mission.dictionaryIds,
  sourceLocale: mission.sourceLocale,
  targetLocales: mission.targetLocales,
  wordCount: mission.wordCount,
  estimatedHours: mission.estimatedHours,
  pricePerHour: mission.pricePerHour,
  totalPrice: mission.totalPrice,
  currency: mission.currency,
  status: mission.status,
  notes: mission.notes,
  completedAt: mission.completedAt?.toISOString(),
  canceledAt: mission.canceledAt?.toISOString(),
  createdAt: mission.createdAt.toISOString(),
  updatedAt: mission.updatedAt.toISOString(),
});

export type NewMission = Pick<
  MissionDocument,
  | 'reviewerId'
  | 'projectId'
  | 'dictionaryIds'
  | 'sourceLocale'
  | 'targetLocales'
  | 'pricePerHour'
  | 'notes'
> &
  MissionEstimate;

/** Books a mission for the client, pending the reviewer's answer. */
export const createMission = async (
  client: SessionUser,
  mission: NewMission
): Promise<MissionDocument> => {
  const now = new Date();
  const document: MissionDocument = {
    _id: new ObjectId(),
    ...mission,
    clientUserId: client.id,
    clientName: client.name,
    clientEmail: client.email,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  await (await getMissionCollection()).insertOne(document);

  return document;
};

export const findMissionById = async (
  missionId: ObjectId
): Promise<MissionDocument | null> =>
  (await getMissionCollection()).findOne({ _id: missionId });

/** Missions of a client, or of a reviewer profile, newest first. */
export const findMissions = async (
  owner: { clientUserId: string } | { reviewerId: ObjectId },
  { page, pageSize }: { page: number; pageSize: number }
): Promise<{ missions: MissionDocument[]; totalItems: number }> => {
  const collection = await getMissionCollection();
  const filter: Filter<MissionDocument> = owner;

  const [missions, totalItems] = await Promise.all([
    collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    collection.countDocuments(filter),
  ]);

  return { missions, totalItems };
};

/**
 * Moves a mission to `nextStatus`, only if it is still in `currentStatus`:
 * two concurrent transitions cannot both apply.
 *
 * @returns `null` when the status changed meanwhile.
 */
export const updateMissionStatus = async (
  missionId: ObjectId,
  currentStatus: MissionStatus,
  nextStatus: MissionStatus
): Promise<MissionDocument | null> => {
  const now = new Date();

  return (await getMissionCollection()).findOneAndUpdate(
    { _id: missionId, status: currentStatus },
    {
      $set: {
        status: nextStatus,
        updatedAt: now,
        ...(nextStatus === 'completed' && { completedAt: now }),
        ...(nextStatus === 'canceled' && { canceledAt: now }),
      },
    },
    { returnDocument: 'after' }
  );
};
