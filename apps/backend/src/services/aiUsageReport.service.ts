import { AICreditUsageModel } from '@schemas/aiCreditUsage.schema';
import { ProjectModel } from '@schemas/project.schema';
import { UserModel } from '@schemas/user.schema';
import {
  CREDIT_TOKENS_EXPRESSION,
  OWN_KEY_EXPRESSION,
} from '@services/aiCredit.service';
import {
  type AICreditFeature,
  formatUTCDay,
  getAICreditUsageDayRange,
} from '@utils/aiCredits';
import {
  type AIUsageRow,
  buildAIUsageDays,
  type NamedAccessKey,
  nameAccessKeyUsage,
  toAIUsageCounts,
} from '@utils/aiUsageReport';
import { type PipelineStage, Types } from 'mongoose';
import type { AIUsageReport } from '@/types/aiCreditUsage.types';

/** Who reads a usage report. */
export type AIUsageViewer = {
  userId: string;
  /** Administers the project or organization of the report. */
  isAdmin: boolean;
};

export type GetAIUsageReportParams = {
  organizationId: string;
  /** Limits the report to one project; the whole organization otherwise. */
  projectId?: string;
  viewer: AIUsageViewer;
  /** Length of the report in UTC days, today included. */
  dayCount: number;
  now?: Date;
};

type AIUsageFacets = {
  days: AIUsageRow<string>[];
  features: AIUsageRow<AICreditFeature>[];
  models: AIUsageRow<{
    provider?: string;
    model?: string;
    isOwnKey: boolean;
  }>[];
  accessKeys: AIUsageRow<string | null>[];
  members?: AIUsageRow<Types.ObjectId | null>[];
  projects?: AIUsageRow<Types.ObjectId | null>[];
};

/** Adds up the calls sharing the same `groupId`, most expensive first. */
const groupUsageBy = (groupId: unknown): PipelineStage.FacetPipelineStage[] => [
  {
    $group: {
      _id: groupId,
      tokens: { $sum: '$tokens' },
      // Records predating `isBilled` were billed
      billedTokens: {
        $sum: {
          $cond: [{ $eq: ['$isBilled', false] }, 0, CREDIT_TOKENS_EXPRESSION],
        },
      },
      requestCount: { $sum: 1 },
    },
  } as PipelineStage.Group,
  { $sort: { tokens: -1 } },
];

const toNullableId = (id: Types.ObjectId | null): string | null =>
  id ? String(id) : null;

/** Names of the members, their email when they have none, by id. */
const getMemberNames = async (
  rows: AIUsageRow<Types.ObjectId | null>[]
): Promise<Map<string, string>> => {
  const users = await UserModel.find(
    { _id: { $in: rows.map((row) => row._id).filter(Boolean) } },
    { name: 1, email: 1 }
  ).lean();

  return new Map(
    users.map((user) => [String(user._id), user.name || user.email])
  );
};

/**
 * AI usage of a project or an organization, own-key calls included. The usage
 * per member is left out for a viewer who is not an admin, and the usage per
 * access key limited to their own keys: a key acts as its creator.
 */
export const getAIUsageReport = async ({
  organizationId,
  projectId,
  viewer,
  dayCount,
  now = new Date(),
}: GetAIUsageReportParams): Promise<AIUsageReport> => {
  const { from, to } = getAICreditUsageDayRange(dayCount, now);
  const isOrganizationScope = !projectId;

  const projectFilter = {
    organizationId: new Types.ObjectId(organizationId),
    ...(projectId ? { _id: new Types.ObjectId(projectId) } : {}),
  };

  const [[facets], projects] = await Promise.all([
    AICreditUsageModel.aggregate<AIUsageFacets>([
      {
        $match: {
          organizationId: new Types.ObjectId(organizationId),
          ...(projectId ? { projectId: new Types.ObjectId(projectId) } : {}),
          createdAt: { $gte: from, $lt: to },
        },
      },
      {
        $facet: {
          days: groupUsageBy({
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          }),
          features: groupUsageBy('$feature'),
          models: groupUsageBy({
            provider: '$provider',
            model: '$model',
            isOwnKey: OWN_KEY_EXPRESSION,
          }),
          accessKeys: groupUsageBy({ $ifNull: ['$accessKeyId', null] }),
          ...(viewer.isAdmin
            ? { members: groupUsageBy({ $ifNull: ['$userId', null] }) }
            : {}),
          ...(isOrganizationScope
            ? { projects: groupUsageBy({ $ifNull: ['$projectId', null] }) }
            : {}),
        },
      },
    ]),
    ProjectModel.find(projectFilter, {
      name: 1,
      'oAuth2Access.clientId': 1,
      'oAuth2Access.name': 1,
      'oAuth2Access.userId': 1,
    }).lean(),
  ]);

  const accessKeys: NamedAccessKey[] = projects.flatMap((project) =>
    (project.oAuth2Access ?? []).map((accessKey) => ({
      clientId: accessKey.clientId,
      name: accessKey.name,
      userId: String(accessKey.userId),
    }))
  );
  const projectNames = new Map(
    projects.map((project) => [String(project._id), project.name])
  );
  const memberNames = facets.members
    ? await getMemberNames(facets.members)
    : undefined;

  return {
    scope: isOrganizationScope ? 'organization' : 'project',
    from: formatUTCDay(from),
    to: formatUTCDay(new Date(to.getTime() - 1)),
    days: buildAIUsageDays(facets.days, from, dayCount),
    byFeature: facets.features.map((row) => ({
      feature: row._id,
      ...toAIUsageCounts(row),
    })),
    byModel: facets.models.map((row) => ({
      provider: row._id.provider ?? undefined,
      model: row._id.model ?? undefined,
      isOwnKey: row._id.isOwnKey,
      ...toAIUsageCounts(row),
    })),
    byAccessKey: nameAccessKeyUsage(
      facets.accessKeys,
      accessKeys,
      viewer.isAdmin ? undefined : viewer.userId
    ),
    byMember:
      facets.members?.map((row) => {
        const userId = toNullableId(row._id);

        return {
          userId,
          name: (userId && memberNames?.get(userId)) || null,
          ...toAIUsageCounts(row),
        };
      }) ?? null,
    byProject:
      facets.projects?.map((row) => {
        const rowProjectId = toNullableId(row._id);

        return {
          projectId: rowProjectId,
          name: (rowProjectId && projectNames.get(rowProjectId)) || null,
          ...toAIUsageCounts(row),
        };
      }) ?? null,
  };
};
