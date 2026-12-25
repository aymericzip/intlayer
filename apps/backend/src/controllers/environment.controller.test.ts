import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

const findDictionaries = vi.fn();
const createDictionary = vi.fn();
const deleteDictionaryById = vi.fn();
const saveProject = vi.fn();

const staging = {
  id: 'staging',
  name: 'staging',
  isDefault: false,
  configuration: {
    ai: { apiKey: 'sk-secret-key-123456789' },
    editor: { applicationURL: 'https://staging.dev' },
  },
};
const preview = {
  id: 'preview',
  name: 'preview',
  isDefault: false,
  configuration: { editor: { applicationURL: 'https://preview.dev' } },
};

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@services/dictionary.service', () => ({
  findDictionaries,
  createDictionary,
  deleteDictionaryById,
}));
vi.mock('@services/project.service', () => ({
  getProjectById: async () => ({
    environments: [staging, preview],
    save: saveProject,
  }),
}));
vi.mock('@services/session.service', () => ({ setActiveEnvironment: vi.fn() }));
vi.mock('@services/database/databaseEnvironmentCopy.service', () => ({}));
vi.mock('@services/database/databaseStorage.service', () => ({}));
vi.mock('@utils/permissions', () => ({ hasPermission: () => () => true }));

const { migrateEnvironment, selectEnvironment } =
  await import('./environment.controller');

const session = {
  user: { id: 'user' },
  project: { id: 'project' },
  session: { id: 'session' },
  roles: ['project_admin'],
};

const createReply = () => ({
  code: vi.fn().mockReturnThis(),
  status: vi.fn().mockReturnThis(),
  send: vi.fn(),
});

/** Copies staging over production, with the given session limits. */
const migrate = async (limits: object = {}, options: object = {}) => {
  const reply = createReply();
  await migrateEnvironment(
    {
      session: { ...session, ...limits },
      body: {
        sourceEnvironmentId: 'staging',
        targetEnvironmentId: 'production',
        strategy: 'overwrite',
        ...options,
      },
    } as unknown as Parameters<typeof migrateEnvironment>[0],
    reply as unknown as FastifyReply
  );
  return reply.send.mock.calls[0]?.[0];
};

describe('migrateEnvironment', () => {
  beforeEach(() => {
    findDictionaries.mockReset();
    createDictionary.mockReset();
    deleteDictionaryById.mockReset();
    saveProject.mockReset();
  });

  it('replaces each variant and item by its own counterpart', async () => {
    findDictionaries
      .mockResolvedValueOnce([
        { id: 'source-default', key: 'hero' },
        { id: 'source-summer', key: 'hero', variant: 'summer' },
        { id: 'source-item', key: 'post', item: 2, metadata: { slug: 'a' } },
      ])
      .mockResolvedValueOnce([
        { id: 'target-summer', key: 'hero', variant: 'summer' },
        { id: 'target-default', key: 'hero' },
      ]);

    const response = await migrate();

    expect(response.data.migratedDictionaries).toBe(3);
    expect(deleteDictionaryById.mock.calls).toEqual([
      ['target-default'],
      ['target-summer'],
    ]);
    expect(
      createDictionary.mock.calls.map(([created]) => created)
    ).toMatchObject([
      { key: 'hero', variant: undefined },
      { key: 'hero', variant: 'summer' },
      { key: 'post', item: 2, metadata: { slug: 'a' } },
    ]);
  });

  it('refuses an access key limited to another environment', async () => {
    const response = await migrate({
      accessKeyId: 'key',
      allowedEnvironmentIds: ['staging'],
    });

    expect(response.success).toBe(false);
    expect(findDictionaries).not.toHaveBeenCalled();
  });

  it('does not claim a configuration copied to an unstored production', async () => {
    const response = await migrate(
      {},
      { migrateContent: false, migrateConfiguration: true }
    );

    expect(response.data.configurationMigrated).toBe(false);
  });
});

describe('migrateEnvironment configuration', () => {
  it('keeps the application URL of the target', async () => {
    const response = await migrate(
      {},
      {
        targetEnvironmentId: 'preview',
        migrateContent: false,
        migrateConfiguration: true,
      }
    );

    expect(response.data.configurationMigrated).toBe(true);
    expect(preview.configuration).toMatchObject({
      ai: staging.configuration.ai,
      editor: { applicationURL: 'https://preview.dev' },
    });
  });
});

describe('selectEnvironment', () => {
  it('returns the environment with its AI key masked', async () => {
    const reply = createReply();
    await selectEnvironment(
      {
        session,
        params: { environmentId: 'staging' },
      } as unknown as Parameters<typeof selectEnvironment>[0],
      reply as unknown as FastifyReply
    );

    expect(reply.send.mock.calls[0]?.[0].data).toMatchObject({
      id: 'staging',
      configuration: { ai: { apiKey: 'sk-secre***********6789' } },
    });
  });
});
