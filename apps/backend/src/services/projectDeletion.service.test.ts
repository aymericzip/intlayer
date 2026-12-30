import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Types } from 'mongoose';

const projectId = new Types.ObjectId();
const organizationId = new Types.ObjectId();
const publicUrl = 'https://files.example.com';

/** Model calls of the deletion, in order: `<model>.<method>` and filter. */
const calls: { name: string; filter: object; update?: object }[] = [];
let imageUrl: string | undefined;

const createModel = (
  modelName: string,
  documents: () => object[] = () => []
) => {
  const record =
    (method: string) => async (filter: object, update?: object) => {
      calls.push({ name: `${modelName}.${method}`, filter, update });
    };

  return {
    find: () => ({ lean: async () => documents() }),
    countDocuments: async () => 2,
    deleteMany: record('deleteMany'),
    updateMany: record('updateMany'),
  };
};

/** Mocks a schema file with recording models. */
const mockSchema = (
  schemaName: string,
  models: Record<string, ReturnType<typeof createModel>>
) => vi.mock(`@schemas/${schemaName}.schema`, () => models);

const createModels = (...modelNames: string[]) =>
  Object.fromEntries(modelNames.map((name) => [name, createModel(name)]));

mockSchema('aiCreditUsage', createModels('AICreditUsageModel'));
mockSchema(
  'analyticsEvent',
  createModels(
    'AnalyticsLiveActivityModel',
    'AnalyticsPageTransitionModel',
    'AnalyticsRollupModel',
    'AnalyticsShortTermRollupModel',
    'AnalyticsVisitorModel'
  )
);
mockSchema(
  'analyticsExperiment',
  createModels(
    'AnalyticsExperimentGoalModel',
    'AnalyticsExperimentParticipantModel'
  )
);
mockSchema(
  'analyticsFunnel',
  createModels('AnalyticsFunnelModel', 'AnalyticsJourneyModel')
);
mockSchema('asset', {
  AssetModel: createModel('AssetModel', () => [
    { s3Key: 'assets/logo.png', localizedFiles: [{ s3Key: 'assets/fr.png' }] },
  ]),
});
mockSchema('cliSessionToken', createModels('CliSessionTokenModel'));
mockSchema(
  'databaseAccess',
  createModels('DatabaseAuthModel', 'DatabasePublicTokenModel')
);
mockSchema(
  'databaseJob',
  createModels('DatabaseJobModel', 'DatabaseMigrationModel')
);
mockSchema('databaseTable', {
  ...createModels('DatabaseTableVersionModel'),
  DatabaseTableModel: createModel('DatabaseTableModel', () => [
    { recordCount: 3 },
    { recordCount: 4 },
  ]),
});
mockSchema('dictionary', createModels('DictionaryModel'));
mockSchema('discussion', createModels('DiscussionModel'));
mockSchema('experiment', createModels('ExperimentModel'));
mockSchema('flag', createModels('FlagModel'));
mockSchema('glossaryTerm', createModels('GlossaryTermModel'));
mockSchema('githubAppLink', createModels('GitHubAppLinkModel'));
mockSchema('oAuth2', createModels('OAuth2AccessTokenModel'));
mockSchema('project', {
  ProjectModel: createModel('ProjectModel', () => [
    { _id: projectId, imageUrl, oAuth2Access: [{ clientId: 'client' }] },
  ]),
});
mockSchema('session', createModels('SessionModel'));
mockSchema('tag', createModels('TagModel'));
mockSchema('user', createModels('UserModel'));

const deleteAssetFromS3 = vi.fn();
const deleteScreenshot = vi.fn();
const deleteProjectRecords = vi.fn();
const reconcileOrganizationStorage = vi.fn();

vi.mock('@logger', () => ({ logger: { info: vi.fn(), error: vi.fn() } }));
vi.mock('@services/blog/assetUpload.service', () => ({ deleteAssetFromS3 }));
vi.mock('@services/project/screenshotStorage.service', () => ({
  deleteScreenshot,
}));
vi.mock('@services/database/recordStore', () => ({ deleteProjectRecords }));
vi.mock('@services/database/databaseStorageReconciliation.service', () => ({
  reconcileOrganizationStorage,
}));
vi.mock('@services/project.service', () => ({
  getProjectById: async () => ({ id: projectId, organizationId }),
}));

const { deleteProjectAndData, getProjectDeletionImpact } =
  await import('./projectDeletion.service');

const getCall = (name: string) => calls.find((call) => call.name === name);

beforeEach(() => {
  calls.length = 0;
  imageUrl = `${publicUrl}/screenshots/${projectId}/home.jpg?v=1`;
  vi.stubEnv('S3_PUBLIC_URL', publicUrl);
  deleteAssetFromS3.mockReset().mockResolvedValue(undefined);
  deleteScreenshot.mockReset().mockResolvedValue(undefined);
  deleteProjectRecords.mockReset().mockResolvedValue(undefined);
  reconcileOrganizationStorage.mockReset().mockResolvedValue(undefined);
});

describe('deleteProjectAndData', () => {
  it('removes the files of the assets and the screenshot', async () => {
    await deleteProjectAndData(projectId);

    expect(deleteAssetFromS3.mock.calls).toEqual([
      ['assets/logo.png'],
      ['assets/fr.png'],
    ]);
    expect(deleteScreenshot).toHaveBeenCalledExactlyOnceWith(imageUrl);
    expect(getCall('AssetModel.deleteMany')).toBeDefined();
  });

  it('never removes an image stored outside of the project', async () => {
    imageUrl = `${publicUrl}/screenshots/another-project/home.jpg`;

    await deleteProjectAndData(projectId);

    expect(deleteScreenshot).not.toHaveBeenCalled();
  });

  it('deletes its own dictionaries and detaches the shared ones', async () => {
    await deleteProjectAndData(projectId);

    expect(getCall('DictionaryModel.deleteMany')?.filter).toEqual({
      projectIds: {
        $in: [projectId],
        $not: { $elemMatch: { $nin: [projectId] } },
      },
    });
    expect(getCall('DictionaryModel.updateMany')?.update).toEqual({
      $pull: { projectIds: { $in: [projectId] } },
    });
  });

  it('deletes the project after its data, and keeps the users', async () => {
    await deleteProjectAndData(projectId);

    const deletions = calls
      .map(({ name }) => name)
      .filter((name) => name.endsWith('.deleteMany'));

    expect(deletions.at(-1)).toBe('ProjectModel.deleteMany');
    expect(deletions).toEqual(
      expect.arrayContaining([
        'TagModel.deleteMany',
        'DatabaseTableModel.deleteMany',
        'GlossaryTermModel.deleteMany',
        'FlagModel.deleteMany',
        'ExperimentModel.deleteMany',
        'OAuth2AccessTokenModel.deleteMany',
      ])
    );
    expect(deletions).not.toContain('UserModel.deleteMany');
    expect(deleteProjectRecords).toHaveBeenCalledOnce();
    expect(getCall('UserModel.updateMany')?.update).toEqual({
      $set: { lastActiveProjectId: null },
    });
  });

  it('goes on when a file or the storage counter fails', async () => {
    deleteAssetFromS3.mockRejectedValue(new Error('S3 is down'));
    reconcileOrganizationStorage.mockRejectedValue(new Error('timeout'));

    await deleteProjectAndData(projectId);

    expect(getCall('ProjectModel.deleteMany')).toBeDefined();
  });
});

describe('getProjectDeletionImpact', () => {
  it('counts the contents, records of every table included', async () => {
    expect(await getProjectDeletionImpact(projectId)).toEqual({
      dictionaryCount: 2,
      sharedDictionaryCount: 2,
      tagCount: 2,
      assetCount: 2,
      databaseTableCount: 2,
      databaseRecordCount: 7,
      flagCount: 2,
      experimentCount: 2,
    });
  });
});
