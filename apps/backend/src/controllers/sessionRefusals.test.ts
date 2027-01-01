import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

/** Permission checks of the request, in order: permission and targets. */
const permissionChecks: { permission: string; context: object }[] = [];
let isPermissionGranted = true;
/** Behavior of every mocked service function. */
let callService: () => unknown = () => undefined;

const createServiceModule = (...functionNames: string[]) =>
  Object.fromEntries(
    functionNames.map((functionName) => [functionName, () => callService()])
  );

vi.doMock('@logger', () => ({
  logger: { info: () => {}, warn: () => {}, error: () => {} },
}));
vi.doMock('@utils/permissions', () => ({
  hasPermission: (_roles: string[], permission: string) => (context: object) =>
    permissionChecks.push({ permission, context }) > 0 && isPermissionGranted,
  getSessionRoles: () => [],
  intersectPermissions: () => [],
}));
vi.doMock('@utils/redis/connectRedis', () => ({
  isRedisEnabled: () => false,
  isRedisReady: () => false,
}));
vi.doMock('@schemas/session.schema', () => ({ SessionModel: {} }));
vi.doMock('@controllers/eventListener.controller', () => ({}));
vi.doMock('@services/accessKeyNotification.service', () =>
  createServiceModule('sendAccessKeyNotification')
);
vi.doMock('@services/analytics.service', () => ({
  ...createServiceModule(
    'getOverview',
    'getContentStats',
    'getLiveVisitorFlow',
    'getAudience',
    'getPageFlow'
  ),
  DEFAULT_AUDIENCE_RANGE: '7d',
}));
vi.doMock('@services/analyticsReport.service', () => ({
  ...createServiceModule(
    'getSchemaInfo',
    'runReport',
    'runRealtimeReport',
    'getAnnotations'
  ),
  AnalyticsReportError: class extends Error {},
}));
vi.doMock('@services/asset.service', () =>
  createServiceModule('findAssets', 'getAssetById', 'deleteAsset')
);
vi.doMock('@services/blog/assetUpload.service', () =>
  createServiceModule('deleteAssetFromS3', 'uploadAsset', 'validateAssetUpload')
);
vi.doMock('@services/ci.service', () =>
  createServiceModule('getCIStatus', 'installCI')
);
vi.doMock('@services/database/databaseEnvironmentCopy.service', () =>
  createServiceModule('copyDatabaseAndRecordJob')
);
vi.doMock('@services/database/databaseStorage.service', () =>
  createServiceModule(
    'assertStorageAvailable',
    'getStorageLimitBytes',
    'setAssetsBytes'
  )
);
vi.doMock('@services/dictionary.service', () => ({
  ...createServiceModule(
    'countDictionaries',
    'createDemoDictionaries',
    'findDictionaries',
    'findDictionarySummaries',
    'getDictionaryByKey',
    'getDictionariesByKeys',
    'getDictionaryById',
    'createDictionary',
    'deleteDictionariesByIds'
  ),
  findLatestDictionaries: () =>
    Promise.resolve(callService()).then((dictionary) => [
      { dictionary, versionList: [] },
    ]),
}));
vi.doMock('@services/email.service', () => createServiceModule('sendEmail'));
vi.doMock('@services/organization.service', () =>
  createServiceModule(
    'getOrganizationById',
    'findOrganizations',
    'countOrganizations',
    'createOrganization',
    'updateOrganizationById',
    'updateOrganizationMailerConfig'
  )
);
vi.doMock('@services/project.service', () => ({
  ...createServiceModule('getProjectById', 'updateProjectById'),
  findProjects: async () => [project],
}));
vi.doMock('@services/project/projectScreenshot.service', () =>
  createServiceModule(
    'hasNewApplicationUrl',
    'refreshApplicationCapture',
    'refreshVisitedApplication',
    'regenerateProjectScreenshot'
  )
);
vi.doMock('@services/projectDeletion.service', () =>
  createServiceModule('deleteProjectAndData', 'getProjectDeletionImpact')
);
vi.doMock('@services/organizationDeletion.service', () =>
  createServiceModule('deleteOrganizationData')
);
vi.doMock('@services/projectAccessKey.service', () =>
  createServiceModule('deleteAccessKey', 'refreshAccessKey')
);
vi.doMock('@services/session.service', () =>
  createServiceModule('setActiveEnvironment', 'setActiveSessionContext')
);
vi.doMock('@services/sourceSync/sourceSyncQueue', () =>
  createServiceModule('scheduleDictionarySourceSync')
);
vi.doMock('@services/tag.service', () =>
  createServiceModule('findTags', 'countTags', 'createTag', 'getTagById')
);
vi.doMock('@services/translationQueue.service', () =>
  createServiceModule('addTranslationJob')
);
vi.doMock('@services/user.service', () => ({}));
vi.doMock('@services/webhook.service', () => ({}));

const { GenericError } = await import('@utils/errors');
const analyticsController = await import('./analytics.controller');
const assetController = await import('./asset.controller');
const dictionaryController = await import('./dictionary.controller');
const environmentController = await import('./environment.controller');
const organizationController = await import('./organization.controller');
const projectController = await import('./project.controller');
const projectAccessKeyController =
  await import('./projectAccessKey.controller');
const tagController = await import('./tag.controller');

const PROJECT_ID = 'b'.repeat(24);
const user = { id: 'user' };
const organization = { id: 'organization', membersIds: [] };
const project = { id: PROJECT_ID, organizationId: 'organization' };
const session = {
  session: { id: 'session' },
  user,
  organization,
  project,
  roles: ['project_admin'],
};
/** What the finder services return. */
const document = {
  id: 'document',
  projectIds: [PROJECT_ID],
  content: new Map(),
};

type SessionValue = 'user' | 'organization' | 'project';
type Refusal = [
  controller: object,
  handlerName: string,
  /** Session values required, in the order they are checked. */
  requiredValues: SessionValue[],
  /** Permission and targets, when one is checked. */
  permission?: [permission: string, targets: object],
  options?: {
    /** The project must belong to the organization. */
    isProjectInOrganization?: true;
    /** For the Intlayer team only, whatever the permissions. */
    isAdminOnly?: true;
    body?: object;
    /** Code of a missing project. */
    missingProjectCode?: string;
  },
];

const ownProjectId = { targetProjectIds: [PROJECT_ID] };
const inOrganization = { isProjectInOrganization: true } as const;

const REFUSALS: Refusal[] = [
  ...[
    'getAnalyticsOverview',
    'getContentStats',
    'getLiveVisitorFlow',
    'getAnalyticsAudience',
    'getPageFlow',
    'getAnalyticsSchema',
    'runAnalyticsReport',
    'runAnalyticsRealtimeReport',
    'getAnalyticsAnnotations',
  ].map((handlerName): Refusal => [
    analyticsController,
    handlerName,
    ['project'],
    ['analytics:read', {}],
    { missingProjectCode: 'PROJECT_NOT_FOUND' },
  ]),
  [
    assetController,
    'getAssets',
    ['project'],
    ['project:read', { targetProjects: [project] }],
  ],
  [
    assetController,
    'getAssetById',
    ['project'],
    ['project:read', { targetProjects: [project] }],
  ],
  [assetController, 'deleteAsset', ['project'], ['dictionary:write', {}]],
  [
    dictionaryController,
    'getDictionaries',
    ['project', 'user'],
    ['dictionary:read', { targetDictionaries: [document] }],
  ],
  [
    dictionaryController,
    'getDictionariesKeys',
    ['project'],
    ['dictionary:read', { targetDictionaries: document }],
  ],
  [
    dictionaryController,
    'getDictionariesUpdateTimestamp',
    ['project'],
    ['dictionary:read', { targetDictionaries: document }],
  ],
  [
    dictionaryController,
    'getDictionaryByKey',
    ['project', 'user'],
    ['dictionary:read', { targetDictionaries: [document] }],
  ],
  [
    dictionaryController,
    'getDictionariesByKeys',
    ['project', 'user'],
    ['dictionary:read', { targetDictionaries: document }],
  ],
  [
    dictionaryController,
    'addDictionary',
    ['project', 'user'],
    ['dictionary:write', {}],
    { body: { dictionary: { key: 'key', projectIds: [PROJECT_ID] } } },
  ],
  [
    dictionaryController,
    'pushDictionaries',
    ['project', 'user'],
    ['dictionary:write', {}],
    { body: { dictionaries: [{ id: 'id', key: 'key' }] } },
  ],
  // Its permission depends on the content: see dictionary.translations.test.ts
  [dictionaryController, 'updateDictionary', ['project']],
  [
    dictionaryController,
    'deleteDictionary',
    ['project'],
    ['dictionary:admin', {}],
  ],
  [
    dictionaryController,
    'deleteDictionaries',
    ['project'],
    ['dictionary:admin', {}],
  ],
  [
    environmentController,
    'addEnvironment',
    ['user', 'project'],
    ['project:write', ownProjectId],
  ],
  [
    environmentController,
    'updateEnvironment',
    ['user', 'project'],
    ['project:write', ownProjectId],
  ],
  [
    environmentController,
    'deleteEnvironment',
    ['user', 'project'],
    ['project:admin', ownProjectId],
  ],
  [environmentController, 'selectEnvironment', ['user', 'project']],
  [environmentController, 'resetToProductionEnvironment', ['user', 'project']],
  [
    environmentController,
    'migrateEnvironment',
    ['user', 'project'],
    ['project:write', ownProjectId],
  ],
  [
    organizationController,
    'getOrganizations',
    ['user'],
    ['organization:read', { targetOrganizations: document }],
  ],
  [
    organizationController,
    'getOrganization',
    [],
    ['organization:read', { targetOrganizations: [document] }],
  ],
  [organizationController, 'addOrganization', ['user']],
  [
    organizationController,
    'updateOrganization',
    ['organization'],
    ['organization:write', { targetOrganizations: [organization] }],
  ],
  [
    organizationController,
    'updateOrganizationMailerConfig',
    ['organization'],
    ['organization:admin', { targetOrganizations: [organization] }],
  ],
  [
    organizationController,
    'deleteOrganizationByIdAdmin',
    [],
    ['organization:admin', { targetOrganizations: [document] }],
    { isAdminOnly: true },
  ],
  [
    organizationController,
    'selectOrganization',
    [],
    ['organization:read', { targetOrganizations: [document] }],
  ],
  [
    projectController,
    'getProjectInsights',
    ['project', 'user'],
    ['dictionary:read', { targetDictionaries: [document] }],
  ],
  [
    projectController,
    'getProjectDeletionImpact',
    ['user', 'project'],
    ['project:admin', ownProjectId],
  ],
  [
    projectController,
    'updateProject',
    ['user', 'project', 'organization'],
    ['project:write', ownProjectId],
    { ...inOrganization, missingProjectCode: 'PROJECT_DATA_NOT_FOUND' },
  ],
  [
    projectController,
    'updateProjectMembers',
    ['user', 'project', 'organization'],
    ['project:write', ownProjectId],
  ],
  [
    projectController,
    'pushProjectConfiguration',
    ['user', 'project', 'organization'],
    ['project:write', ownProjectId],
    inOrganization,
  ],
  [
    projectController,
    'regenerateProjectScreenshot',
    ['project', 'organization'],
    ['project:write', ownProjectId],
    inOrganization,
  ],
  [
    projectController,
    'refreshProjectCapture',
    ['project'],
    [
      'project:read',
      { targetProjects: [project], targetProjectIds: [PROJECT_ID] },
    ],
  ],
  [
    projectController,
    'triggerBuild',
    ['project', 'organization'],
    ['project:write', ownProjectId],
    inOrganization,
  ],
  [
    projectController,
    'triggerWebhook',
    ['project', 'organization'],
    ['project:write', ownProjectId],
    inOrganization,
  ],
  [
    projectController,
    'deleteProject',
    ['user', 'organization', 'project'],
    ['project:admin', ownProjectId],
    inOrganization,
  ],
  [
    projectController,
    'deleteProjectByIdAdmin',
    [],
    ['project:admin', { targetProjectIds: ['document'] }],
    { isAdminOnly: true },
  ],
  [
    projectController,
    'getCIConfiguration',
    ['project', 'user'],
    ['project:read', { targetProjects: [project] }],
  ],
  [
    projectController,
    'pushCIConfiguration',
    ['user', 'project', 'organization'],
    ['project:write', ownProjectId],
    inOrganization,
  ],
  [
    projectAccessKeyController,
    'deleteAccessKey',
    ['project', 'user'],
    ['project:write', ownProjectId],
  ],
  [
    projectAccessKeyController,
    'refreshAccessKey',
    ['project', 'user'],
    ['project:write', ownProjectId],
  ],
  [
    tagController,
    'getTags',
    ['user', 'organization'],
    ['tag:read', { targetTags: document }],
  ],
  [
    tagController,
    'addTag',
    ['user', 'organization', 'project'],
    [
      'tag:write',
      {
        targetTags: [
          {
            creatorId: 'user',
            organizationId: 'organization',
            projectId: PROJECT_ID,
            key: 'tag',
          },
        ],
      },
    ],
    { body: { key: 'tag' } },
  ],
  [
    tagController,
    'updateTag',
    ['user', 'organization'],
    ['tag:write', { targetTags: [document] }],
  ],
  [
    tagController,
    'deleteTag',
    ['user', 'organization'],
    ['tag:admin', { targetTags: [document] }],
  ],
];

/** Calls a handler and returns the status and the error code it answers. */
const callHandler = async (
  [controller, handlerName, , , options]: Refusal,
  requestSession: object | null
): Promise<[status: number | undefined, code: string | undefined]> => {
  let status: number | undefined;
  let code: string | undefined;
  const reply = {
    code: (statusCode: number) => {
      status = statusCode;
      return reply;
    },
    status: (statusCode: number) => reply.code(statusCode),
    send: (payload: { error?: { code: string } }) => {
      code = payload.error?.code;
    },
  };
  const handler = (
    controller as Record<
      string,
      (request: object, reply: FastifyReply) => Promise<void>
    >
  )[handlerName]!;

  await handler(
    {
      session: requestSession,
      headers: {},
      query: { keys: 'key' },
      params: {
        assetId: 'id',
        dictionaryId: 'id',
        dictionaryKey: 'key',
        environmentId: 'id',
        organizationId: 'id',
        projectId: 'id',
        tagId: 'id',
        visitorId: 'id',
      },
      body: options?.body ?? {
        name: 'name',
        clientId: 'client',
        webhookIndex: 0,
        dictionaryIds: ['id'],
        sourceEnvironmentId: 'source',
        targetEnvironmentId: 'target',
        strategy: 'overwrite',
      },
    },
    reply as unknown as FastifyReply
  );

  return [status, code];
};

const MISSING_VALUE_CODES: Record<SessionValue, string> = {
  user: 'USER_NOT_DEFINED',
  organization: 'ORGANIZATION_NOT_DEFINED',
  project: 'PROJECT_NOT_DEFINED',
};

describe.each(
  REFUSALS.map((refusal) => [refusal[1], refusal] as [string, Refusal])
)('%s refusals', (_handlerName, refusal) => {
  const [, , requiredValues, permission, options] = refusal;
  const allowedSession = options?.isAdminOnly
    ? { ...session, roles: ['admin'] }
    : session;

  beforeEach(() => {
    permissionChecks.length = 0;
    isPermissionGranted = true;
    callService = () => Promise.resolve(document);
  });

  it('refuses each missing session value, in order', async () => {
    const getMissingCode = (value: SessionValue): string =>
      (value === 'project' && options?.missingProjectCode) ||
      MISSING_VALUE_CODES[value];

    for (const [index, missingValue] of requiredValues.entries()) {
      // Every later value is missing too: the first one checked answers
      const missingValues = Object.fromEntries(
        requiredValues.slice(index).map((value) => [value, null])
      );
      const [, code] = await callHandler(refusal, {
        ...session,
        ...missingValues,
      });

      expect(code).toBe(getMissingCode(missingValue));
    }

    if (requiredValues[0]) {
      const [, code] = await callHandler(refusal, null);

      expect(code).toBe(getMissingCode(requiredValues[0]));
    }

    expect(permissionChecks).toEqual([]);
  });

  if (options?.isProjectInOrganization) {
    it('refuses the project of another organization before the permission', async () => {
      const foreignProject = { ...project, organizationId: 'other' };

      expect(
        await callHandler(refusal, { ...session, project: foreignProject })
      ).toEqual([403, 'PROJECT_NOT_IN_ORGANIZATION']);
      expect(permissionChecks).toEqual([]);
    });
  }

  if (options?.isAdminOnly) {
    it('refuses the administrator of an organization', async () => {
      const organizationAdminSession = { ...session, roles: ['org_admin'] };

      expect(await callHandler(refusal, organizationAdminSession)).toEqual([
        403,
        'PERMISSION_DENIED',
      ]);
    });
  }

  if (permission) {
    it('refuses a denied permission, checked with its targets', async () => {
      isPermissionGranted = false;

      expect(await callHandler(refusal, allowedSession)).toEqual([
        403,
        'PERMISSION_DENIED',
      ]);
      // A handler may first probe a wider access
      expect(permissionChecks.at(-1)).toEqual({
        permission: permission[0],
        context: { ...allowedSession, ...permission[1] },
      });
    });
  }

  it('answers the errors of the services', async () => {
    callService = () => {
      throw new GenericError('TAG_NOT_FOUND');
    };
    expect(await callHandler(refusal, allowedSession)).toEqual([
      404,
      'TAG_NOT_FOUND',
    ]);

    callService = () => Promise.reject(new Error('unexpected'));
    const [status, code] = await callHandler(refusal, allowedSession);
    expect(status).toBe(500);
    expect(code).not.toBe('TAG_NOT_FOUND');
  });
});
