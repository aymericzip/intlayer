import { gzipSync } from 'node:zlib';
import { CopyObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { AssetModel } from '@schemas/asset.schema';
import { DictionaryModel } from '@schemas/dictionary.schema';
import { DiscussionModel } from '@schemas/discussion.schema';
import { GlossaryTermModel } from '@schemas/glossaryTerm.schema';
import { OrganizationModel } from '@schemas/organization.schema';
import { ProjectModel } from '@schemas/project.schema';
import { TagModel } from '@schemas/tag.schema';
import { encryptArchive } from '@utils/archiveEncryption';
import { getAssetS3Keys } from '@utils/asset/assetFiles';
import { GenericError } from '@utils/errors';
import { removeObjectKeys } from '@utils/removeObjectKeys';
import { getS3Client } from '@utils/s3/s3Client';
import { mongo, type Types } from 'mongoose';

/**
 * Folder of the organization archives, in the bucket of the assets. The `/s3`
 * route does not serve it, but the bucket may be public: data is encrypted.
 */
export const ORGANIZATION_ARCHIVE_PREFIX = 'archives/organizations';

/** Folder of one organization archive, e.g. `archives/organizations/<id>/<date>`. */
export const getOrganizationArchivePrefix = (
  organizationId: Types.ObjectId | string,
  archivedAt: Date
): string =>
  `${ORGANIZATION_ARCHIVE_PREFIX}/${String(organizationId)}/${archivedAt
    .toISOString()
    .replace(/[:.]/g, '-')}`;

type ArchivedConfiguration = Record<string, unknown> & {
  ai?: Record<string, unknown>;
};

type ProjectDocument = Record<string, unknown> & {
  oAuth2Access?: Record<string, unknown>[];
  repository?: Record<string, unknown>;
  configuration?: ArchivedConfiguration;
  environments?: (Record<string, unknown> & {
    configuration?: ArchivedConfiguration;
  })[];
  webhooks?: Record<string, unknown> & {
    webhooks?: Record<string, unknown>[];
  };
};

/** Drops the AI provider key of the configuration of a document. */
const removeAIKey = <
  ConfiguredDocument extends { configuration?: ArchivedConfiguration },
>(
  document: ConfiguredDocument
): ConfiguredDocument =>
  document.configuration?.ai
    ? {
        ...document,
        configuration: {
          ...document.configuration,
          ai: removeObjectKeys(document.configuration.ai, ['apiKey']),
        },
      }
    : document;

/**
 * Drops live credentials from an archived project: access key secrets and
 * bearer tokens, the repository token, the AI provider keys and the webhook
 * secrets. Restored keys must be recreated.
 */
export const removeProjectSecrets = <Project extends ProjectDocument>(
  project: Project
): Project => ({
  ...removeAIKey(project),
  ...(project.environments
    ? { environments: project.environments.map(removeAIKey) }
    : {}),
  ...(project.webhooks?.webhooks
    ? {
        webhooks: {
          ...project.webhooks,
          webhooks: project.webhooks.webhooks.map((webhook) =>
            removeObjectKeys(webhook, ['secret'])
          ),
        },
      }
    : {}),
  oAuth2Access: (project.oAuth2Access ?? []).map(
    ({
      clientSecret: _clientSecret,
      accessToken: _accessToken,
      ...accessKey
    }) => accessKey
  ),
  ...(project.repository
    ? { repository: removeObjectKeys(project.repository, ['token']) }
    : {}),
});

/**
 * Archives an organization before its deletion: one gzipped and encrypted
 * Extended JSON file (organization, projects, dictionaries, tags, glossary, discussions,
 * asset records), read with `scripts/read-organization-archive.ts`, and a copy
 * of every asset file under `assets/`. The copies are not encrypted, as the
 * assets were already public.
 *
 * Secrets are left out (mailer credentials, access key secrets and tokens,
 * repository token, AI provider keys, webhook secrets). Analytics, AI credit
 * logs and session tokens are not archived.
 *
 * @param organizationId - The organization to archive.
 * @param archivedAt - Archive date, part of the archive path.
 * @returns The archive folder in the bucket.
 * @throws GenericError `ORGANIZATION_ARCHIVE_FAILED` when the encryption or an
 *   upload fails, so the caller never deletes unarchived data.
 */
export const archiveOrganization = async (
  organizationId: Types.ObjectId,
  archivedAt: Date = new Date()
): Promise<string> => {
  const organization = await OrganizationModel.findById(organizationId, {
    mailerConfig: 0,
  }).lean();
  const projects = await ProjectModel.find({ organizationId }).lean();
  const projectIds = projects.map((project) => project._id);

  const [dictionaries, tags, glossaryTerms, discussions, assets] =
    await Promise.all([
      DictionaryModel.find({ projectIds: { $in: projectIds } }).lean(),
      TagModel.find({
        $or: [{ organizationId }, { projectId: { $in: projectIds } }],
      }).lean(),
      GlossaryTermModel.find({ projectId: { $in: projectIds } }).lean(),
      DiscussionModel.find({
        $or: [{ organizationId }, { projectId: { $in: projectIds } }],
      }).lean(),
      AssetModel.find({ projectId: { $in: projectIds } }).lean(),
    ]);

  const archivePrefix = getOrganizationArchivePrefix(
    organizationId,
    archivedAt
  );
  const s3Client = getS3Client();

  const archive = {
    version: 1,
    archivedAt,
    organization,
    projects: projects.map((project) =>
      removeProjectSecrets(project as unknown as ProjectDocument)
    ),
    dictionaries,
    tags,
    glossaryTerms,
    discussions,
    assets,
  };

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `${archivePrefix}/data.json.gz.enc`,
        Body: encryptArchive(
          gzipSync(mongo.BSON.EJSON.stringify(archive, { relaxed: true }))
        ),
        ContentType: 'application/octet-stream',
      })
    );

    for (const s3Key of assets.flatMap(getAssetS3Keys)) {
      await s3Client.send(
        new CopyObjectCommand({
          Bucket: process.env.S3_BUCKET_NAME,
          Key: `${archivePrefix}/${s3Key}`,
          CopySource: encodeURI(`${process.env.S3_BUCKET_NAME}/${s3Key}`),
        })
      );
    }
  } catch (error) {
    throw new GenericError('ORGANIZATION_ARCHIVE_FAILED', {
      organizationId,
      reason: error instanceof Error ? error.message : String(error),
    });
  }

  return archivePrefix;
};
