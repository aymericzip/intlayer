import type { IntlayerConfig } from '@intlayer/types/config';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pushConfig } from './pushConfig';

let configuration: Pick<IntlayerConfig, 'database' | 'flags'>;
const pushProjectConfiguration = vi.fn(async () => ({ data: {} }));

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
    project: { pushProjectConfiguration },
    flag: { pushFlagDeclarations: async () => ({ data: [] }) },
  }),
}));
vi.mock('./utils/selectCmsEnvironment', () => ({
  selectCmsEnvironment: vi.fn(),
}));
vi.mock('./utils/pushDatabaseSchemas', () => ({
  hasDatabaseTables: () => Boolean(configuration.database?.tables),
  pushDatabaseSchemas: async () => true,
}));

describe('config push sidebar defaults', () => {
  beforeEach(() => {
    configuration = {};
    pushProjectConfiguration.mockClear();
  });

  it('sends explicit false values when declarations are removed', async () => {
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith({
      sidebarSections: { database: false, variants: false, flags: false },
    });
  });

  it('enables declared flags even if their values default to false', async () => {
    configuration.flags = { checkout: { type: 'boolean', default: false } };
    await pushConfig();
    expect(pushProjectConfiguration).toHaveBeenCalledWith({
      ...configuration,
      sidebarSections: { database: false, variants: false, flags: true },
    });
  });

  it.each([false, true, { names: ['control', 'test'] }])(
    'detects table variants set to %j',
    async (variants) => {
      configuration.database = { tables: { user: {}, post: { variants } } };
      await pushConfig();
      expect(pushProjectConfiguration).toHaveBeenCalledWith({
        ...configuration,
        sidebarSections: {
          database: true,
          variants: Boolean(variants),
          flags: false,
        },
      });
    }
  );

  it('leaves project defaults untouched on a dry run', async () => {
    await pushConfig({ dryRun: true });
    expect(pushProjectConfiguration).not.toHaveBeenCalled();
  });
});
