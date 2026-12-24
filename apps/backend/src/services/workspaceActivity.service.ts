import type { ActivityType } from '@intlayer/backend-contract/common';
import { AICreditUsageModel } from '@schemas/aiCreditUsage.schema';
import { AssetModel } from '@schemas/asset.schema';
import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { DiscussionModel } from '@schemas/discussion.schema';
import { ExperimentModel } from '@schemas/experiment.schema';
import { FlagModel } from '@schemas/flag.schema';
import { OAuth2AccessTokenModel } from '@schemas/oAuth2.schema';
import { ProjectModel } from '@schemas/project.schema';
import { SessionModel } from '@schemas/session.schema';
import { TagModel } from '@schemas/tag.schema';
import { UserModel } from '@schemas/user.schema';
import { getOrganizationById } from '@services/organization.service';
import { getProjectById } from '@services/project.service';
import {
  type ActivityEvent,
  getLatestDate,
  getLatestEvents,
  RECENT_EVENT_COUNT,
} from '@utils/activity';
import { Types } from 'mongoose';
import type { Organization } from '@/types/organization.types';
import type { Project } from '@/types/project.types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Period of the active members and of the AI calls. */
const ACTIVITY_PERIOD_MS = 30 * DAY_MS;

/** A resource saved again within this delay is still a creation. */
const CREATION_DELAY_MS = 60 * 1000;

export type WorkspaceActivity = {
  lastActiveAt: Date | null;
  activeMemberCount: number;
  projectCount: number;
  dictionaryCount: number;
  discussionCount: number;
  aiRequestCount: number;
  events: ActivityEvent[];
};

type ActivityProject = {
  id: Types.ObjectId | string;
  name: string;
  oAuth2Access?: Pick<Project['oAuth2Access'][number], 'clientId' | 'name'>[];
};

type WorkspaceScope = {
  organization: Pick<Organization, 'id' | 'membersIds' | 'adminsIds'>;
  projects: ActivityProject[];
  /** Set when the activity is the one of a single project. */
  project?: Pick<Project, 'id' | 'viewersIds'>;
};

/** Event whose project and author are still ids. */
type RawEvent = ActivityEvent & { projectId?: string; userId?: string };

/** Fields read from a resource, whatever its collection. */
type ResourceRecord = {
  createdAt?: Date;
  updatedAt: Date;
  projectId?: Types.ObjectId;
  projectIds?: Types.ObjectId[];
  creatorId?: Types.ObjectId;
  uploadedBy?: Types.ObjectId;
  key?: string;
  name?: string;
  originalName?: string;
};

type ContextRecord = {
  userId?: Types.ObjectId | string;
  createdAt: Date;
  updatedAt: Date;
};

type ResourceCollection = Pick<typeof SessionModel.collection, 'find'>;
type ResourceFilter = Parameters<ResourceCollection['find']>[0];

/** Latest created or updated resources of a collection, as events. */
const findResourceEvents = async (
  type: ActivityType,
  collection: ResourceCollection,
  filter: ResourceFilter
): Promise<RawEvent[]> => {
  // Raw collection: a common shape for every model, without their content
  const records = await collection
    .find<ResourceRecord>(
      { ...filter, updatedAt: { $type: 'date' } },
      {
        sort: { updatedAt: -1 },
        limit: RECENT_EVENT_COUNT,
        projection: {
          createdAt: 1,
          updatedAt: 1,
          projectId: 1,
          projectIds: 1,
          creatorId: 1,
          uploadedBy: 1,
          key: 1,
          name: 1,
          originalName: 1,
        },
      }
    )
    .toArray();

  return records.map((record) => {
    const isCreation =
      record.createdAt !== undefined &&
      record.updatedAt.getTime() - record.createdAt.getTime() <
        CREATION_DELAY_MS;
    const authorId = record.creatorId ?? record.uploadedBy;
    const projectId = record.projectId ?? record.projectIds?.[0];

    return {
      type,
      action: isCreation ? 'created' : 'updated',
      date: record.updatedAt,
      label: record.key ?? record.name ?? record.originalName,
      projectId: projectId && String(projectId),
      // The author of an update is not stored
      userId: isCreation && authorId ? String(authorId) : undefined,
    };
  });
};

/** Latest use of each access key: CLI, CI and SDK calls. */
const findAccessKeyEvents = async (
  projects: ActivityProject[]
): Promise<RawEvent[]> => {
  const accessKeys = projects.flatMap((project) =>
    (project.oAuth2Access ?? []).map(({ clientId, name }) => ({
      clientId,
      name,
      projectId: String(project.id),
    }))
  );

  if (accessKeys.length === 0) return [];

  const lastUses = await OAuth2AccessTokenModel.aggregate<{
    _id: string;
    date: Date;
  }>([
    {
      $match: { clientId: { $in: accessKeys.map(({ clientId }) => clientId) } },
    },
    { $group: { _id: '$clientId', date: { $max: '$updatedAt' } } },
    { $sort: { date: -1 } },
    { $limit: RECENT_EVENT_COUNT },
  ]);

  return lastUses.map(({ _id, date }) => {
    const accessKey = accessKeys.find(({ clientId }) => clientId === _id);

    return {
      type: 'accessKey',
      date,
      label: accessKey?.name,
      projectId: accessKey?.projectId,
    };
  });
};

/** Replaces the ids of the events by the names shown to the admin. */
const nameEvents = async (
  events: RawEvent[],
  projects: ActivityProject[]
): Promise<ActivityEvent[]> => {
  const userIds = [
    ...new Set(events.flatMap(({ userId }) => (userId ? [userId] : []))),
  ];
  const users =
    userIds.length > 0
      ? await UserModel.find(
          { _id: { $in: userIds } },
          { name: 1, email: 1 }
        ).lean<{ _id: Types.ObjectId; name?: string; email: string }[]>()
      : [];
  const userNames = new Map(
    users.map(({ _id, name, email }) => [String(_id), name || email])
  );
  const projectNames = new Map(
    projects.map(({ id, name }) => [String(id), name])
  );

  return events.map(({ projectId, userId, ...event }) => ({
    ...event,
    projectName: projectId ? projectNames.get(projectId) : undefined,
    userName: userId ? userNames.get(userId) : undefined,
  }));
};

/**
 * Traces left in a workspace: visits of its members, use of its access keys,
 * resources of its projects, AI discussions and calls.
 *
 * Only its members count for the visits: an admin who opens the workspace does
 * not make it active.
 */
const getWorkspaceActivity = async ({
  organization,
  projects,
  project,
}: WorkspaceScope): Promise<WorkspaceActivity> => {
  const organizationId = new Types.ObjectId(String(organization.id));
  const projectIds = projects.map(({ id }) => new Types.ObjectId(String(id)));
  const memberIds = [
    ...new Set(
      [
        ...(organization.membersIds ?? []),
        ...(organization.adminsIds ?? []),
        ...(project?.viewersIds ?? []),
      ].map(String)
    ),
  ];
  const memberObjectIds = memberIds.map((id) => new Types.ObjectId(id));

  const inProjects = { projectId: { $in: projectIds } };
  // Discussions and AI calls may have no project
  const inWorkspace = project ? inProjects : { organizationId };
  const periodStart = new Date(Date.now() - ACTIVITY_PERIOD_MS);
  const recentAICalls = { ...inWorkspace, createdAt: { $gte: periodStart } };

  const [
    sessions,
    cliTokens,
    accessKeyEvents,
    resourceEvents,
    discussions,
    dictionaryCount,
    discussionCount,
    aiRequestCount,
    aiUserIds,
    lastAICall,
  ] = await Promise.all([
    // `userId` is written by better-auth and absent from the mongoose schema:
    // query the raw collection, strictQuery would drop the filter.
    SessionModel.collection
      .find<ContextRecord>(
        {
          userId: { $in: [...memberObjectIds, ...memberIds] },
          ...(project
            ? { activeProjectId: { $in: projectIds } }
            : { activeOrganizationId: organizationId }),
        },
        { projection: { userId: 1, createdAt: 1, updatedAt: 1 } }
      )
      .toArray(),
    CliSessionTokenModel.find(
      {
        userId: { $in: memberObjectIds },
        organizationId: String(organizationId),
        ...(project ? { projectId: String(project.id) } : {}),
      },
      { userId: 1, createdAt: 1, updatedAt: 1 }
    ).lean<ContextRecord[]>(),
    findAccessKeyEvents(projects),
    Promise.all([
      findResourceEvents('project', ProjectModel.collection, {
        _id: { $in: projectIds },
      }),
      findResourceEvents('dictionary', DictionaryModel.collection, {
        projectIds: { $in: projectIds },
      }),
      findResourceEvents('tag', TagModel.collection, inProjects),
      findResourceEvents('flag', FlagModel.collection, inProjects),
      findResourceEvents('experiment', ExperimentModel.collection, inProjects),
      findResourceEvents(
        'databaseTable',
        DatabaseTableModel.collection,
        inProjects
      ),
      findResourceEvents('asset', AssetModel.collection, inProjects),
    ]),
    DiscussionModel.find(
      inWorkspace,
      { title: 1, updatedAt: 1, userId: 1, projectId: 1 },
      { sort: { updatedAt: -1 }, limit: RECENT_EVENT_COUNT }
    ).lean<
      {
        title?: string;
        updatedAt: Date;
        userId?: Types.ObjectId;
        projectId?: Types.ObjectId;
      }[]
    >(),
    DictionaryModel.countDocuments({ projectIds: { $in: projectIds } }),
    DiscussionModel.countDocuments(inWorkspace),
    AICreditUsageModel.countDocuments(recentAICalls),
    AICreditUsageModel.distinct('userId', recentAICalls),
    AICreditUsageModel.findOne(
      inWorkspace,
      { createdAt: 1 },
      { sort: { createdAt: -1 } }
    ).lean<{ createdAt: Date } | null>(),
  ]);

  const events: RawEvent[] = [
    ...sessions.map(({ userId, createdAt }) => ({
      type: 'signIn' as const,
      date: createdAt,
      userId: userId && String(userId),
    })),
    ...cliTokens.map(({ userId, createdAt }) => ({
      type: 'cliLogin' as const,
      date: createdAt,
      userId: userId && String(userId),
    })),
    ...accessKeyEvents,
    ...resourceEvents.flat(),
    ...discussions.map(({ title, updatedAt, userId, projectId }) => ({
      type: 'discussion' as const,
      date: updatedAt,
      label: title || undefined,
      userId: userId && String(userId),
      projectId: projectId && String(projectId),
    })),
  ];

  const visits = [...sessions, ...cliTokens];
  const activeMemberIds = new Set(
    [
      ...visits
        .filter(({ updatedAt }) => updatedAt >= periodStart)
        .map(({ userId }) => String(userId)),
      ...aiUserIds.map(String),
    ].filter((userId) => memberIds.includes(userId))
  );

  return {
    lastActiveAt: getLatestDate([
      ...events.map(({ date }) => date),
      ...visits.map(({ updatedAt }) => updatedAt),
      lastAICall?.createdAt,
    ]),
    activeMemberCount: activeMemberIds.size,
    projectCount: projects.length,
    dictionaryCount,
    discussionCount,
    aiRequestCount,
    events: await nameEvents(getLatestEvents(events), projects),
  };
};

/**
 * Recent activity in an organization and all its projects.
 *
 * @param organizationId - Id of the organization.
 */
export const getOrganizationActivity = async (
  organizationId: string
): Promise<WorkspaceActivity> => {
  const organization = await getOrganizationById(organizationId);
  const projects = await ProjectModel.find(
    { organizationId: organization.id },
    { name: 1, 'oAuth2Access.clientId': 1, 'oAuth2Access.name': 1 }
  );

  return getWorkspaceActivity({ organization, projects });
};

/**
 * Recent activity in one project.
 *
 * @param projectId - Id of the project.
 */
export const getProjectActivity = async (
  projectId: string
): Promise<WorkspaceActivity> => {
  const project = await getProjectById(projectId);
  const organization = await getOrganizationById(project.organizationId);

  return getWorkspaceActivity({ organization, projects: [project], project });
};
