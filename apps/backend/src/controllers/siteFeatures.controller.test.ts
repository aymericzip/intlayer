import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

const PROJECT_ID = 'a'.repeat(24);
const ORGANIZATION_ID = 'b'.repeat(24);
const STAGING_ID = 'c'.repeat(24);

const project = {
  id: PROJECT_ID,
  organizationId: ORGANIZATION_ID,
  name: 'Shop',
  membersIds: ['member'],
  adminsIds: [],
  viewersIds: ['viewer'],
  memberAccess: [
    { userId: 'limited', allowedEnvironmentIds: [STAGING_ID] },
  ] as object[],
  environments: [
    {
      id: STAGING_ID,
      name: 'staging',
      isDefault: false,
      configuration: {
        editor: { applicationURL: 'https://staging-shop.dev' },
        studio: {},
        analytics: { enabled: true },
      },
    },
  ],
  configuration: {
    editor: { applicationURL: 'https://shop.com' },
    liveContent: { enabled: true },
  },
};
const organization = {
  id: ORGANIZATION_ID,
  adminsIds: [],
  membersIds: ['member', 'viewer', 'limited'],
};
const updateFlagValue = vi.fn(async (_scope, key: string, value) => ({
  id: 'flag',
  key,
  value,
  environmentId: null,
}));
const sendFlagUpdate = vi.fn();
const sendLiveCheck = vi.fn((_target: object) => 1);

vi.mock('@controllers/eventListener.controller', () => ({
  sendFlagUpdate,
  sendLiveCheck,
}));
vi.mock('@services/project.service', () => ({
  findProjects: async () => [project],
  getProjectById: async () => project,
}));
vi.mock('@services/organization.service', () => ({
  findOrganizations: async () => [organization],
  getOrganizationById: async () => organization,
}));
vi.mock('@services/flag.service', () => ({
  findFlags: async () => [],
  updateFlagValue,
}));
vi.mock('@services/experiment/experiment.service', () => ({
  findExperiments: async () => [],
}));
vi.mock('@schemas/flag.schema', () => ({
  FlagModel: { exists: async () => ({ _id: 'flag' }) },
}));
vi.mock('@schemas/experiment.schema', () => ({
  ExperimentModel: { exists: async () => null },
}));
vi.mock('@schemas/databaseTable.schema', () => ({
  DatabaseTableModel: { exists: async () => null },
  DatabaseTableVersionModel: {},
}));
vi.mock('@services/database/databaseTable.service', () => ({
  listTableDocuments: async () => [],
  createTableResolver: vi.fn(),
}));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const { getSiteFlags, getSiteProjects, startLiveCheck, updateSiteFlagValue } =
  await import('./siteFeatures.controller');

/** Session of a user whose selected project is another one. */
const createSession = (userId: string) => ({
  user: { id: userId },
  session: { activeEnvironmentId: 'd'.repeat(24) },
  organization: null,
  project: null,
  authType: 'session',
  permissions: [],
  roles: [],
});

type Handler = (request: never, reply: FastifyReply) => Promise<void>;

/** Runs a handler and returns its status and its body. */
const call = async (
  handler: unknown,
  userId: string,
  request: object = {}
): Promise<{ status: number; body: { data?: any; error?: any } }> => {
  const response = { status: 200, body: {} };
  const reply = {
    status: (status: number) => {
      response.status = status;
      return reply;
    },
    code: (status: number) => reply.status(status),
    header: () => reply,
    send: (body: object) => {
      response.body = body;
      return reply;
    },
  };

  await (handler as Handler)(
    {
      session: createSession(userId),
      params: { projectId: PROJECT_ID, flagKey: 'beta' },
      query: {},
      headers: {},
      body: { value: true },
      ...request,
    } as never,
    reply as unknown as FastifyReply
  );

  return response;
};

const savedSecret = process.env.BETTER_AUTH_SECRET;

beforeEach(() => {
  process.env.BETTER_AUTH_SECRET = 'test-secret';
  updateFlagValue.mockClear();
  sendFlagUpdate.mockClear();
});

afterEach(() => {
  if (savedSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
  else process.env.BETTER_AUTH_SECRET = savedSecret;
});

describe('getSiteProjects', () => {
  it('lists the features used and the environments', async () => {
    const { body } = await call(getSiteProjects, 'member', {
      query: { url: 'https://shop.com' },
    });

    expect(body.data).toEqual([
      {
        id: PROJECT_ID,
        name: 'Shop',
        applicationURL: 'https://shop.com',
        backendURL: 'https://back.intlayer.org',
        liveContentURL: null,
        environments: [
          { id: null, name: 'Production' },
          { id: STAGING_ID, name: 'staging' },
        ],
        features: {
          analytics: false,
          liveContent: true,
          flags: true,
          experiments: false,
          database: false,
        },
      },
    ]);
  });
});

describe('getSiteProjects of an environment', () => {
  it('puts the environment serving the site first, with its settings', async () => {
    const { body } = await call(getSiteProjects, 'member', {
      query: { url: 'https://staging-shop.dev' },
    });

    expect(body.data[0]).toMatchObject({
      applicationURL: 'https://staging-shop.dev',
      environments: [
        { id: STAGING_ID, name: 'staging' },
        { id: null, name: 'Production' },
      ],
      features: { analytics: true, liveContent: true },
    });
  });
});

describe('startLiveCheck', () => {
  it('sends the check to the production servers by default', async () => {
    const { body } = await call(startLiveCheck, 'member');

    expect(body.data).toEqual({
      checkId: expect.any(String),
      serverCount: 1,
    });
    expect(sendLiveCheck).toHaveBeenCalledWith({
      projectId: PROJECT_ID,
      environmentId: null,
      checkId: body.data.checkId,
    });
  });

  it('refuses a user outside the project, and an unknown environment', async () => {
    expect((await call(startLiveCheck, 'stranger')).body.error.code).toBe(
      'PERMISSION_DENIED'
    );
    expect(
      (
        await call(startLiveCheck, 'member', {
          query: { environmentId: 'e'.repeat(24) },
        })
      ).body.error.code
    ).toBe('ENVIRONMENT_NOT_FOUND');
  });
});

describe('updateSiteFlagValue', () => {
  const readToken = async (userId: string): Promise<string | null> =>
    (await call(getSiteFlags, userId)).body.data.writeToken;

  it('changes a flag of the named project with the token of the read', async () => {
    const { body } = await call(updateSiteFlagValue, 'member', {
      headers: { authorization: `Bearer ${await readToken('member')}` },
    });

    expect(body.data).toMatchObject({ key: 'beta', value: true });
    expect(updateFlagValue.mock.calls[0]?.[0].environmentId).toBeNull();
    expect(sendFlagUpdate).toHaveBeenCalledTimes(1);
  });

  it('refuses a write without the token, or with the one of another user', async () => {
    const token = await readToken('member');

    for (const [userId, authorization] of [
      ['member', undefined],
      ['member', 'Bearer anything'],
      ['viewer', `Bearer ${token}`],
    ]) {
      const { body } = await call(updateSiteFlagValue, userId!, {
        headers: { authorization },
      });
      expect(body.error.code).toBe('PERMISSION_DENIED');
    }
    expect(updateFlagValue).not.toHaveBeenCalled();
  });

  it('gives no token to a viewer', async () => {
    expect(await readToken('viewer')).toBeNull();
  });
});
