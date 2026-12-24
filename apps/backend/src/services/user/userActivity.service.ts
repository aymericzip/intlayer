import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { DiscussionModel } from '@schemas/discussion.schema';
import { ProjectModel } from '@schemas/project.schema';
import { SessionModel } from '@schemas/session.schema';
import {
  type ActivityEvent,
  getLatestDate,
  getLatestEvents,
  RECENT_EVENT_COUNT,
} from '@utils/activity';
import { Types } from 'mongoose';

export type UserActivity = {
  lastActiveAt: Date | null;
  activeSessionCount: number;
  projectCount: number;
  dictionaryCount: number;
  discussionCount: number;
  events: ActivityEvent[];
};

type Timestamps = { createdAt: Date; updatedAt: Date };

/**
 * Traces a user left on the platform: sign-ins, CLI logins, projects,
 * dictionaries and AI discussions.
 *
 * Sessions are refreshed at most once a day, and removed when the user signs
 * out.
 *
 * @param userId - Id of the user.
 * @returns The counters and the latest events of the user.
 */
export const getUserActivity = async (
  userId: string | Types.ObjectId
): Promise<UserActivity> => {
  const userObjectId = new Types.ObjectId(userId);
  const latestFirst = { sort: { createdAt: -1 }, limit: RECENT_EVENT_COUNT };

  const [
    sessions,
    cliTokens,
    createdProjects,
    dictionaries,
    discussions,
    projectCount,
    dictionaryCount,
    discussionCount,
  ] = await Promise.all([
    // `userId` is written by better-auth and absent from the mongoose schema:
    // query the raw collection, strictQuery would drop the filter.
    SessionModel.collection
      .find<Timestamps & { expiresAt: Date }>(
        {
          userId: { $in: [userObjectId, String(userObjectId)] },
        },
        { projection: { createdAt: 1, updatedAt: 1, expiresAt: 1 } }
      )
      .toArray(),
    CliSessionTokenModel.find(
      { userId: userObjectId },
      { createdAt: 1, updatedAt: 1 }
    ).lean<Timestamps[]>(),
    ProjectModel.find(
      { creatorId: userObjectId },
      { name: 1, createdAt: 1 },
      latestFirst
    ).lean<{ name: string; createdAt: Date }[]>(),
    DictionaryModel.find(
      { creatorId: userObjectId },
      { key: 1, createdAt: 1 },
      latestFirst
    ).lean<{ key: string; createdAt: Date }[]>(),
    DiscussionModel.find(
      { userId: userObjectId },
      { title: 1, updatedAt: 1 },
      { sort: { updatedAt: -1 }, limit: RECENT_EVENT_COUNT }
    ).lean<{ title?: string; updatedAt: Date }[]>(),
    ProjectModel.countDocuments({
      $or: [
        { membersIds: userObjectId },
        { adminsIds: userObjectId },
        { viewersIds: userObjectId },
      ],
    }),
    DictionaryModel.countDocuments({ creatorId: userObjectId }),
    DiscussionModel.countDocuments({ userId: userObjectId }),
  ]);

  const events: ActivityEvent[] = [
    ...sessions.map(({ createdAt }) => ({
      type: 'signIn' as const,
      date: createdAt,
    })),
    ...cliTokens.map(({ createdAt }) => ({
      type: 'cliLogin' as const,
      date: createdAt,
    })),
    ...createdProjects.map(({ name, createdAt }) => ({
      type: 'project' as const,
      action: 'created' as const,
      date: createdAt,
      label: name,
    })),
    ...dictionaries.map(({ key, createdAt }) => ({
      type: 'dictionary' as const,
      action: 'created' as const,
      date: createdAt,
      label: key,
    })),
    ...discussions.map(({ title, updatedAt }) => ({
      type: 'discussion' as const,
      date: updatedAt,
      ...(title ? { label: title } : {}),
    })),
  ];

  const now = Date.now();

  return {
    lastActiveAt: getLatestDate([
      ...events.map(({ date }) => date),
      ...sessions.map(({ updatedAt }) => updatedAt),
      ...cliTokens.map(({ updatedAt }) => updatedAt),
    ]),
    activeSessionCount: sessions.filter(
      ({ expiresAt }) => new Date(expiresAt).getTime() > now
    ).length,
    projectCount,
    dictionaryCount,
    discussionCount,
    events: getLatestEvents(events),
  };
};
