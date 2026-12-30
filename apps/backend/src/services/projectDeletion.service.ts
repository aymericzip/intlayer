import { logger } from '@logger';
import { AICreditUsageModel } from '@schemas/aiCreditUsage.schema';
import {
  AnalyticsLiveActivityModel,
  AnalyticsPageTransitionModel,
  AnalyticsRollupModel,
  AnalyticsShortTermRollupModel,
  AnalyticsVisitorModel,
} from '@schemas/analyticsEvent.schema';
import {
  AnalyticsExperimentGoalModel,
  AnalyticsExperimentParticipantModel,
} from '@schemas/analyticsExperiment.schema';
import {
  AnalyticsFunnelModel,
  AnalyticsJourneyModel,
} from '@schemas/analyticsFunnel.schema';
import { AssetModel } from '@schemas/asset.schema';
import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import {
  DatabaseAuthModel,
  DatabasePublicTokenModel,
} from '@schemas/databaseAccess.schema';
import {
  DatabaseJobModel,
  DatabaseMigrationModel,
} from '@schemas/databaseJob.schema';
import {
  DatabaseTableModel,
  DatabaseTableVersionModel,
} from '@schemas/databaseTable.schema';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { DiscussionModel } from '@schemas/discussion.schema';
import { ExperimentModel } from '@schemas/experiment.schema';
import { FlagModel } from '@schemas/flag.schema';
import { GitHubAppLinkModel } from '@schemas/githubAppLink.schema';
import { GlossaryTermModel } from '@schemas/glossaryTerm.schema';
import { OAuth2AccessTokenModel } from '@schemas/oAuth2.schema';
import { ProjectModel } from '@schemas/project.schema';
import { SessionModel } from '@schemas/session.schema';
import { TagModel } from '@schemas/tag.schema';
import { UserModel } from '@schemas/user.schema';
import { deleteAssetFromS3 } from '@services/blog/assetUpload.service';
import { reconcileOrganizationStorage } from '@services/database/databaseStorageReconciliation.service';
import { deleteProjectRecords } from '@services/database/recordStore';
import { getProjectById } from '@services/project.service';
import { deleteScreenshot } from '@services/project/screenshotStorage.service';
import { getAssetS3Keys } from '@utils/asset/assetFiles';
import { Types } from 'mongoose';
import type { ProjectDocument } from '@/types/project.types';
import type { ProjectDeletionImpact } from '@/types/projectDeletion.types';

/** S3 files removed at the same time. */
const S3_DELETION_BATCH_SIZE = 20;

/** Logs a failed best-effort cleanup step without aborting the deletion. */
const logCleanupFailure =
  (step: string) =>
  (error: unknown): void => {
    logger.error(
      `Project deletion: ${step} failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  };

/** Dictionaries that belong to none but the given projects. */
const getOwnedDictionariesFilter = (projectIds: Types.ObjectId[]) => ({
  projectIds: {
    $in: projectIds,
    $not: { $elemMatch: { $nin: projectIds } },
  },
});

/** Dictionaries the given projects share with at least another one. */
const getSharedDictionariesFilter = (projectIds: Types.ObjectId[]) => ({
  $and: [
    { projectIds: { $in: projectIds } },
    { projectIds: { $elemMatch: { $nin: projectIds } } },
  ],
});

/**
 * Counts what the deletion of a project removes, in all its environments.
 *
 * @param projectId - The project to delete.
 */
export const getProjectDeletionImpact = async (
  projectId: string | Types.ObjectId
): Promise<ProjectDeletionImpact> => {
  const projectObjectId = new Types.ObjectId(String(projectId));
  const filter = { projectId: projectObjectId };

  const [
    dictionaryCount,
    sharedDictionaryCount,
    tagCount,
    assetCount,
    tables,
    flagCount,
    experimentCount,
  ] = await Promise.all([
    DictionaryModel.countDocuments(
      getOwnedDictionariesFilter([projectObjectId])
    ),
    DictionaryModel.countDocuments(
      getSharedDictionariesFilter([projectObjectId])
    ),
    TagModel.countDocuments(filter),
    AssetModel.countDocuments(filter),
    DatabaseTableModel.find(filter, { recordCount: 1 }).lean(),
    FlagModel.countDocuments(filter),
    ExperimentModel.countDocuments(filter),
  ]);

  return {
    dictionaryCount,
    sharedDictionaryCount,
    tagCount,
    assetCount,
    databaseTableCount: tables.length,
    databaseRecordCount: tables.reduce(
      (total, { recordCount }) => total + (recordCount ?? 0),
      0
    ),
    flagCount,
    experimentCount,
  };
};

/** Removes the S3 files and records of the projects' assets. */
const deleteProjectAssets = async (
  projectIds: Types.ObjectId[]
): Promise<void> => {
  const assets = await AssetModel.find(
    { projectId: { $in: projectIds } },
    { s3Key: 1, 'localizedFiles.s3Key': 1 }
  ).lean();

  const s3Keys = assets.flatMap(getAssetS3Keys);

  for (let index = 0; index < s3Keys.length; index += S3_DELETION_BATCH_SIZE) {
    await Promise.all(
      s3Keys
        .slice(index, index + S3_DELETION_BATCH_SIZE)
        .map((s3Key) =>
          deleteAssetFromS3(s3Key).catch(
            logCleanupFailure(`S3 removal of ${s3Key}`)
          )
        )
    );
  }

  await AssetModel.deleteMany({ projectId: { $in: projectIds } });
};

/**
 * Deletes the dictionaries owned only by the given projects, and detaches the
 * ones shared with other projects.
 */
const deleteProjectDictionaries = async (
  projectIds: Types.ObjectId[]
): Promise<void> => {
  await DictionaryModel.deleteMany(getOwnedDictionariesFilter(projectIds));

  await DictionaryModel.updateMany(
    { projectIds: { $in: projectIds } },
    { $pull: { projectIds: { $in: projectIds } } }
  );
};

/**
 * Permanently deletes projects (with their environments, webhooks and access
 * keys) and everything attached to them: dictionaries, tags, glossary, assets and
 * screenshots (S3 files included), databases, feature flags, experiments,
 * discussions, analytics, AI usage logs and OAuth2 tokens. Dictionaries shared
 * with other projects are only detached. Users are kept: the sessions and
 * users pointing at the projects are cleared.
 *
 * The projects go last, so a deletion that failed halfway can be run again.
 *
 * @param projectIds - The projects to delete.
 */
export const deleteProjectsAndData = async (
  projectIds: Types.ObjectId[]
): Promise<void> => {
  if (projectIds.length === 0) return;

  const projects = await ProjectModel.find(
    { _id: { $in: projectIds } },
    { imageUrl: 1, 'oAuth2Access.clientId': 1 }
  ).lean();
  const accessKeyClientIds = projects.flatMap((project) =>
    (project.oAuth2Access ?? []).map((accessKey) => accessKey.clientId)
  );
  const projectIdStrings = projectIds.map(String);
  const filter = { projectId: { $in: projectIds } };

  // First: the running jobs stop writing, the access keys stop working
  await Promise.all([
    DatabaseJobModel.deleteMany(filter),
    OAuth2AccessTokenModel.deleteMany({
      clientId: { $in: accessKeyClientIds },
    }),
  ]);

  await deleteProjectAssets(projectIds);

  for (const { _id, imageUrl } of projects) {
    // Only the files of the project: the image can come from another address
    const screenshotPrefix = `${process.env.S3_PUBLIC_URL}/screenshots/${String(_id)}/`;

    if (!imageUrl?.startsWith(screenshotPrefix)) continue;

    await deleteScreenshot(imageUrl).catch(
      logCleanupFailure(`S3 removal of ${imageUrl}`)
    );
  }

  await deleteProjectDictionaries(projectIds);
  await deleteProjectRecords(projectIds);

  await Promise.all([
    TagModel.deleteMany(filter),
    DiscussionModel.deleteMany(filter),
    GlossaryTermModel.deleteMany(filter),
    FlagModel.deleteMany(filter),
    ExperimentModel.deleteMany(filter),
    GitHubAppLinkModel.deleteMany(filter),
    DatabaseTableModel.deleteMany(filter),
    DatabaseTableVersionModel.deleteMany(filter),
    DatabaseMigrationModel.deleteMany(filter),
    DatabasePublicTokenModel.deleteMany(filter),
    DatabaseAuthModel.deleteMany(filter),
    // The credits used this month stay counted on the organization
    AICreditUsageModel.deleteMany(filter),
    AnalyticsRollupModel.deleteMany(filter),
    AnalyticsVisitorModel.deleteMany(filter),
    AnalyticsShortTermRollupModel.deleteMany(filter),
    AnalyticsLiveActivityModel.deleteMany(filter),
    AnalyticsPageTransitionModel.deleteMany(filter),
    AnalyticsJourneyModel.deleteMany(filter),
    AnalyticsFunnelModel.deleteMany(filter),
    AnalyticsExperimentParticipantModel.deleteMany(filter),
    AnalyticsExperimentGoalModel.deleteMany(filter),
  ]);

  await ProjectModel.deleteMany({ _id: { $in: projectIds } });

  // Not an activity of the users: their dates tell the inactive organizations
  await Promise.all([
    SessionModel.updateMany(
      { activeProjectId: { $in: projectIds } },
      { $set: { activeProjectId: null, activeEnvironmentId: null } },
      { timestamps: false }
    ),
    CliSessionTokenModel.updateMany(
      { projectId: { $in: projectIdStrings } },
      { $set: { projectId: null, environmentId: null } }
    ),
    UserModel.updateMany(
      { lastActiveProjectId: { $in: projectIdStrings } },
      { $set: { lastActiveProjectId: null } },
      { timestamps: false }
    ),
  ]);

  logger.info(`Project(s) deleted with their data: ${projectIdStrings}`);
};

/**
 * Permanently deletes one project and its data, see `deleteProjectsAndData`,
 * then gives its storage back to the organization.
 *
 * @param projectId - The project to delete.
 * @returns The deleted project.
 * @throws GenericError `PROJECT_NOT_DEFINED` when it does not exist.
 */
export const deleteProjectAndData = async (
  projectId: string | Types.ObjectId
): Promise<ProjectDocument> => {
  const project = await getProjectById(projectId);

  await deleteProjectsAndData([new Types.ObjectId(String(project.id))]);

  await reconcileOrganizationStorage(
    new Types.ObjectId(String(project.organizationId))
  ).catch(logCleanupFailure('storage reconciliation'));

  return project;
};
