import { type Filter, ObjectId } from 'mongodb';
import type { ShowcaseProject } from '#/utils/projectActions/types';
import { getProjectCollection } from './database';
import type { ProjectDocument, VoteResult } from './types';

/** Characters with a meaning in a regular expression. */
const REGULAR_EXPRESSION_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

const escapeRegularExpression = (value: string): string =>
  value.replace(REGULAR_EXPRESSION_CHARACTERS, '\\$&');

/** A 24-character hexadecimal id, or `null`. */
export const parseProjectId = (projectId: string): ObjectId | null =>
  /^[a-f\d]{24}$/i.test(projectId) ? new ObjectId(projectId) : null;

/**
 * Maps a stored project to the API shape: vote lists become counts, and the
 * user's own vote and ownership are computed.
 *
 * @param project - The stored project.
 * @param userId - The signed-in user, if any.
 */
export const toShowcaseProject = (
  project: ProjectDocument,
  userId?: string
): ShowcaseProject => ({
  id: project._id.toHexString(),
  title: project.title,
  description: project.description,
  imageUrl: project.imageUrl,
  logoUrl: project.logoUrl,
  websiteUrl: project.websiteUrl,
  githubUrl: project.githubUrl ?? undefined,
  tags: project.tags ?? [],
  upvotes: project.upvoters?.length ?? 0,
  isUpVoted: userId ? (project.upvoters ?? []).includes(userId) : false,
  downvotes: project.downvoters?.length ?? 0,
  isDownVoted: userId ? (project.downvoters ?? []).includes(userId) : false,
  isOpenSource: project.isOpenSource ?? false,
  createdAt: new Date(project.createdAt).toISOString(),
  lastScanDate: project.lastScanDate
    ? new Date(project.lastScanDate).toISOString()
    : undefined,
  intlayerVersion: project.intlayerVersion,
  libsUsed: project.libsUsed ?? [],
  packageDetails: project.packageDetails ?? {},
  scanDetails: project.scanDetails,
  owner: project.owner,
  status: project.status,
  isOwner: userId ? project.owner === userId : false,
});

export type ProjectListFilters = {
  search?: string;
  selectedUseCases?: string[];
  isOpenSource?: boolean;
  page: number;
  pageSize: number;
};

/**
 * Lists projects, best voted first then newest.
 *
 * @returns The page of projects and the total count.
 */
export const findProjects = async ({
  search,
  selectedUseCases,
  isOpenSource,
  page,
  pageSize,
}: ProjectListFilters): Promise<{
  projects: ProjectDocument[];
  totalItems: number;
}> => {
  const query: Filter<ProjectDocument> = {};

  if (isOpenSource) query.githubUrl = { $exists: true, $nin: [null, ''] };

  if (selectedUseCases && selectedUseCases.length > 0) {
    query.tags = { $in: selectedUseCases };
  }

  const searchText = search?.trim();

  if (searchText) {
    const pattern = new RegExp(escapeRegularExpression(searchText), 'i');
    query.$or = [
      { title: pattern },
      { description: pattern },
      { tags: pattern },
    ];
  }

  const collection = await getProjectCollection();
  const [totalItems, projects] = await Promise.all([
    collection.countDocuments(query),
    collection
      .aggregate<ProjectDocument>([
        { $match: query },
        {
          $addFields: {
            score: {
              $subtract: [
                { $size: { $ifNull: ['$upvoters', []] } },
                { $size: { $ifNull: ['$downvoters', []] } },
              ],
            },
          },
        },
        { $sort: { score: -1, createdAt: -1 } },
        { $skip: (page - 1) * pageSize },
        { $limit: pageSize },
      ])
      .toArray(),
  ]);

  return { projects, totalItems };
};

/** Id and dates of every project, for the sitemap. */
export const findProjectDates = async (): Promise<
  Pick<ProjectDocument, '_id' | 'createdAt' | 'lastScanDate'>[]
> =>
  (await getProjectCollection())
    .find(
      { status: { $ne: 'pending_scan' } },
      { projection: { _id: 1, createdAt: 1, lastScanDate: 1 } }
    )
    .toArray();

export const findProjectById = async (
  projectId: ObjectId
): Promise<ProjectDocument | null> =>
  (await getProjectCollection()).findOne({ _id: projectId });

/**
 * Finds a project on the same host as the URL: `example.com` and
 * `example.com/path` are duplicates, `sub.example.com` is not.
 */
export const findProjectOnSameHost = async (
  websiteUrl: string
): Promise<ProjectDocument | null> => {
  const { hostname } = new URL(websiteUrl);
  const hostPattern = new RegExp(
    `^https?://${escapeRegularExpression(hostname)}(/|$)`,
    'i'
  );

  return (await getProjectCollection()).findOne({ websiteUrl: hostPattern });
};

export const findOtherProjects = async (
  excludedProjectId: ObjectId,
  limit: number
): Promise<ProjectDocument[]> =>
  (await getProjectCollection())
    .find({ _id: { $ne: excludedProjectId } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

export type NewProject = Pick<
  ProjectDocument,
  'title' | 'websiteUrl' | 'githubUrl' | 'logoUrl' | 'tags' | 'owner'
>;

/** Saves a submitted project, waiting for its scan. */
export const createProject = async (
  newProject: NewProject
): Promise<ProjectDocument> => {
  const project: ProjectDocument = {
    ...newProject,
    _id: new ObjectId(),
    description: '',
    imageUrl: '',
    upvoters: [],
    downvoters: [],
    isOpenSource: false,
    createdAt: new Date(),
    libsUsed: [],
    packageDetails: {},
    status: 'pending_scan',
  };

  await (await getProjectCollection()).insertOne(project);

  return project;
};

export type ProjectUpdate = Partial<Omit<ProjectDocument, '_id' | 'owner'>>;

/** Applies an update; `null` when the project no longer exists. */
export const updateProject = async (
  projectId: ObjectId,
  update: ProjectUpdate
): Promise<ProjectDocument | null> =>
  (await getProjectCollection()).findOneAndUpdate(
    { _id: projectId },
    { $set: update },
    { returnDocument: 'after' }
  );

export const deleteProject = async (projectId: ObjectId): Promise<void> => {
  await (await getProjectCollection()).deleteOne({ _id: projectId });
};

/**
 * Toggles the user's vote. An upvote removes a downvote and the reverse.
 * Single atomic update, so concurrent votes are never lost.
 *
 * @returns The new votes, or `null` when the project does not exist.
 */
export const toggleVote = async (
  projectId: ObjectId,
  userId: string,
  direction: 'up' | 'down'
): Promise<VoteResult | null> => {
  const [field, oppositeField] =
    direction === 'up'
      ? (['upvoters', 'downvoters'] as const)
      : (['downvoters', 'upvoters'] as const);

  const updated = await (
    await getProjectCollection()
  ).findOneAndUpdate(
    { _id: projectId },
    [
      {
        $set: {
          [field]: {
            $cond: [
              { $in: [userId, { $ifNull: [`$${field}`, []] }] },
              {
                $setDifference: [{ $ifNull: [`$${field}`, []] }, [userId]],
              },
              {
                $concatArrays: [{ $ifNull: [`$${field}`, []] }, [userId]],
              },
            ],
          },
          [oppositeField]: {
            $setDifference: [{ $ifNull: [`$${oppositeField}`, []] }, [userId]],
          },
        },
      },
    ],
    { returnDocument: 'after' }
  );

  if (!updated) return null;

  const { upvotes, isUpVoted, downvotes, isDownVoted } = toShowcaseProject(
    updated,
    userId
  );

  return { upvotes, isUpVoted, downvotes, isDownVoted };
};
