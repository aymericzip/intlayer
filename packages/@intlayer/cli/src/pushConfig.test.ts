import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type {
  DatabaseVariantsConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import { pushConfig } from './pushConfig';

let configuration: Partial<
  Pick<IntlayerConfig, 'database' | 'flags' | 'auth' | 'studio' | 'system'>
>;
const pushProjectConfiguration = vi.fn(async () => ({ data: {} }));
const updateEnvironment = vi.fn(async () => ({ data: [] }));
const selectEnvironment = vi.fn(async () => ({}));
const staging = { id: 'staging-id', name: 'staging', isDefault: false };
const getCliSessionMe = vi.fn(async () => ({
  data: {
    environment: undefined as object | undefined,
    project: {
      environments: [
        { id: 'production', name: 'production', isDefault: true },
        staging,
      ],
    },
  },
}));

vi.mock('@intlayer/config/node', () => ({
  getConfiguration: () => configuration,
}));
vi.mock('@intlayer/config/logger', () => ({
  getAppLogger: () => vi.fn(),
  colorize: String,
  colorizeObject: String,
}));
vi.mock('@intlayer/engine/cli', () => ({ logConfigDetails: vi.fn() }));
vi.mock('./utils/checkAccess', () => ({
  checkCMSAuth: async () => true,
  getAuthenticatedAPI: async () => ({
    oAuth: { getCliSessionMe },
    project: { pushProjectConfiguration },
    environment: { updateEnvironment, selectEnvironment },
    flag: { pushFlagDeclarations: async () => ({ data: [] }) },
  }),
}));
vi.mock('./utils/getProjectFramework', () => ({
  getProjectFramework: () => 'nextjs',
}));
vi.mock('./utils/pushDatabaseSchemas', () => ({
  hasDatabaseTables: () => Boolean(configuration.database?.tables),
  pushDatabaseSchemas: async () => true,
}));

describe('config push sidebar defaults', () => {
  beforeEach(() => {
    configuration = {
      system: { baseDir: '/project' } as IntlayerConfig['system'],
    };
    pushProjectConfiguration.mockClear();
  });

  it('sends explicit false values when declarations are removed', async () => {
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        sidebarSections: { database: false, variants: false, flags: false },
      })
    );
  });

  it('enables declared flags even if their values default to false', async () => {
    configuration.flags = { checkout: { type: 'boolean', default: false } };
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        ...configuration,
        sidebarSections: { database: false, variants: false, flags: true },
      })
    );
  });

  it.each<DatabaseVariantsConfig>([
    false,
    true,
    { names: ['control', 'test'] },
  ])('detects table variants set to %j', async (variants) => {
    configuration.database = { tables: { user: {}, post: { variants } } };
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        ...configuration,
        sidebarSections: {
          database: true,
          variants: Boolean(variants),
          flags: false,
        },
      })
    );
  });

  it('sends the project settings under the stored keys, without the access key', async () => {
    configuration = {
      ...configuration,
      auth: {
        clientId: 'client-id',
        clientSecret: 'client-secret',
        applicationURL: 'http://localhost:3000',
      },
      studio: {
        enabled: true,
        url: 'https://cms.example.com',
        dictionaryPriorityStrategy: 'local_first',
      },
    };
    await pushConfig();

    const [body] = pushProjectConfiguration.mock.calls[0] as unknown as [
      Record<string, unknown>,
    ];

    expect(body.editor).toEqual({
      applicationURL: 'http://localhost:3000',
      cmsURL: 'https://cms.example.com',
    });
    expect(JSON.stringify(body)).not.toContain('client-secret');
  });

  it('sends the framework detected in the project', async () => {
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({ framework: 'nextjs' })
    );
  });

  it('leaves project defaults untouched on a dry run', async () => {
    await pushConfig({ dryRun: true });
    expect(pushProjectConfiguration).not.toHaveBeenCalled();
  });

  it('pushes the configuration when production is already selected', async () => {
    await pushConfig({ configOptions: { env: 'production' } });
    expect(pushProjectConfiguration).toHaveBeenCalledTimes(1);
  });

  it('pushes to the selected environment, without changing the project', async () => {
    const session = await getCliSessionMe();
    getCliSessionMe.mockResolvedValueOnce(session).mockResolvedValueOnce({
      data: { ...session.data, environment: staging },
    });
    configuration.auth = {
      applicationURL: 'https://staging.example.com',
    } as IntlayerConfig['auth'];

    await pushConfig({ configOptions: { env: 'staging' } });

    expect(selectEnvironment).toHaveBeenCalledWith('staging-id');
    expect(updateEnvironment).toHaveBeenCalledWith('staging-id', {
      configuration: expect.objectContaining({
        editor: expect.objectContaining({
          applicationURL: 'https://staging.example.com',
        }),
      }),
    });
    expect(pushProjectConfiguration).not.toHaveBeenCalled();
  });

  it('stops before writing when the project lookup fails', async () => {
    const originalExitCode = process.exitCode;
    getCliSessionMe.mockRejectedValueOnce(new Error('PROJECT_NOT_DEFINED'));
    try {
      await pushConfig({ configOptions: { env: 'production' } });
      expect(process.exitCode).toBe(1);
      expect(pushProjectConfiguration).not.toHaveBeenCalled();
    } finally {
      process.exitCode = originalExitCode;
    }
  });
});
