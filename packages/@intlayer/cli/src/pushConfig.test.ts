import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type {
  DatabaseVariantsConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import { pushConfig } from './pushConfig';

let configuration: Partial<
  Pick<
    IntlayerConfig,
    | 'database'
    | 'flags'
    | 'experiments'
    | 'editor'
    | 'analytics'
    | 'auth'
    | 'studio'
    | 'system'
  >
>;

const noSections = {
  database: false,
  variants: false,
  flags: false,
  experiments: false,
  editor: false,
  analytics: false,
};
const getFlags = vi.fn(async () => ({ data: [] as object[] }));
const pushFlagDeclarations = vi.fn(async () => ({ data: [] }));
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
    flag: { getFlags, pushFlagDeclarations },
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
    pushFlagDeclarations.mockClear();
  });

  it('sends explicit false values when declarations are removed', async () => {
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        sidebarSections: noSections,
      })
    );
  });

  it('enables declared flags even if their values default to false', async () => {
    configuration.flags = { checkout: { type: 'boolean', default: false } };
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        ...configuration,
        sidebarSections: { ...noSections, flags: true },
      })
    );
  });

  it('releases the flags of Studio once the last one is removed', async () => {
    getFlags.mockResolvedValueOnce({
      data: [{ key: 'checkout', kind: 'code', isDeclared: true }],
    });
    await pushConfig();
    expect(pushFlagDeclarations).toHaveBeenCalledWith({
      flags: {},
      content: {},
    });
  });

  it('pushes no flag when Studio has none of the configuration', async () => {
    getFlags.mockResolvedValueOnce({
      data: [{ key: 'content.hero', kind: 'content', isDeclared: true }],
    });
    await pushConfig();
    getFlags.mockRejectedValueOnce(new Error('FORBIDDEN'));
    await pushConfig();
    expect(pushFlagDeclarations).not.toHaveBeenCalled();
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
          ...noSections,
          database: true,
          variants: Boolean(variants),
        },
      })
    );
  });

  it.each([true, false])(
    'follows the editor and the analytics set to %j',
    async (enabled) => {
      configuration.editor = { enabled, port: 8000 };
      configuration.analytics = { enabled, flushInterval: 0, sampleRate: 1 };
      await pushConfig();
      expect(pushProjectConfiguration).toHaveBeenCalledWith(
        expect.objectContaining({
          sidebarSections: {
            ...noSections,
            editor: enabled,
            analytics: enabled,
          },
        })
      );
    }
  );

  it('enables the experiments once declared', async () => {
    configuration.experiments = {};
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith(
      expect.objectContaining({
        sidebarSections: { ...noSections, experiments: true },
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
