import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { decryptArchive } from '@utils/archiveEncryption';
import { isPublicS3Key } from '@utils/s3/s3Url';
import { Types } from 'mongoose';

const sendMock = vi.fn();

vi.mock('@utils/s3/s3Client', () => ({
  getS3Client: () => ({ send: sendMock }),
}));
vi.mock('@schemas/organization.schema', () => ({ OrganizationModel: {} }));
vi.mock('@schemas/project.schema', () => ({ ProjectModel: {} }));
vi.mock('@schemas/dictionary.schema', () => ({ DictionaryModel: {} }));
vi.mock('@schemas/tag.schema', () => ({ TagModel: {} }));
vi.mock('@schemas/glossaryTerm.schema', () => ({ GlossaryTermModel: {} }));
vi.mock('@schemas/discussion.schema', () => ({ DiscussionModel: {} }));
vi.mock('@schemas/asset.schema', () => ({ AssetModel: {} }));

const [
  { OrganizationModel },
  { ProjectModel },
  { DictionaryModel },
  { TagModel },
  { GlossaryTermModel },
  { DiscussionModel },
  { AssetModel },
] = await Promise.all([
  import('@schemas/organization.schema'),
  import('@schemas/project.schema'),
  import('@schemas/dictionary.schema'),
  import('@schemas/tag.schema'),
  import('@schemas/glossaryTerm.schema'),
  import('@schemas/discussion.schema'),
  import('@schemas/asset.schema'),
]);
const {
  archiveOrganization,
  getOrganizationArchivePrefix,
  removeProjectSecrets,
} = await import('./organizationArchive.service');

afterEach(() => {
  vi.unstubAllEnvs();
  sendMock.mockReset();
});

describe('removeProjectSecrets', () => {
  it('drops access key secrets, tokens and the repository token', () => {
    const project = removeProjectSecrets({
      name: 'Website',
      oAuth2Access: [
        {
          clientId: 'client',
          clientSecret: 'secret',
          accessToken: ['token'],
          name: 'CI',
        },
      ],
      repository: { provider: 'github', token: 'repository-token' },
    });

    expect(project).toEqual({
      name: 'Website',
      oAuth2Access: [{ clientId: 'client', name: 'CI' }],
      repository: { provider: 'github' },
    });
  });
});

describe('removeProjectSecrets of the configurations', () => {
  it('drops the AI provider keys and the webhook secrets', () => {
    const project = removeProjectSecrets({
      configuration: { ai: { provider: 'openai', apiKey: 'sk-project' } },
      environments: [
        { name: 'production' },
        { name: 'staging', configuration: { ai: { apiKey: 'sk-staging' } } },
      ],
      webhooks: { webhooks: [{ name: 'Vercel', secret: 'hook-secret' }] },
    });

    expect(project).toEqual({
      configuration: { ai: { provider: 'openai' } },
      environments: [
        { name: 'production' },
        { name: 'staging', configuration: { ai: {} } },
      ],
      webhooks: { webhooks: [{ name: 'Vercel' }] },
      oAuth2Access: [],
    });
  });
});

describe('getOrganizationArchivePrefix', () => {
  it('builds a key-safe folder per organization and date', () => {
    expect(
      getOrganizationArchivePrefix(
        'org-id',
        new Date('2026-11-20T03:00:00.000Z')
      )
    ).toBe('archives/organizations/org-id/2026-11-20T03-00-00-000Z');
  });
});

describe('archiveOrganization', () => {
  /** Query answering the given documents. */
  const findDocuments = (documents: unknown) => () => ({
    lean: async () => documents,
  });

  beforeEach(() => {
    vi.stubEnv('S3_BUCKET_NAME', 'intlayer');
    vi.stubEnv('BETTER_AUTH_SECRET', 'secret');
    Object.assign(OrganizationModel, {
      findById: findDocuments({ name: 'Acme' }),
    });
    for (const model of [
      ProjectModel,
      DictionaryModel,
      TagModel,
      GlossaryTermModel,
      DiscussionModel,
      AssetModel,
    ]) {
      Object.assign(model, { find: findDocuments([]) });
    }
  });

  it('writes an encrypted archive outside the public folders of the bucket', async () => {
    const archivePrefix = await archiveOrganization(new Types.ObjectId());
    const { Bucket, Key, Body } = sendMock.mock.calls[0]![0].input;

    expect(Bucket).toBe('intlayer');
    expect(Key).toBe(`${archivePrefix}/data.json.gz.enc`);
    expect(isPublicS3Key(Key)).toBe(false);
    expect(() => gunzipSync(Body)).toThrow();
    expect(
      JSON.parse(gunzipSync(decryptArchive(Body)).toString())
    ).toMatchObject({ organization: { name: 'Acme' } });
  });

  it('uploads nothing when it cannot encrypt', async () => {
    vi.stubEnv('BETTER_AUTH_SECRET', '');

    await expect(
      archiveOrganization(new Types.ObjectId())
    ).rejects.toMatchObject({ errorKey: 'ORGANIZATION_ARCHIVE_FAILED' });
    expect(sendMock).not.toHaveBeenCalled();
  });
});
