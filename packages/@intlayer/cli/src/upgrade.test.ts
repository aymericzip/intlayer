import { beforeEach, describe, expect, it, vi } from 'bun:test';

const engine = vi.hoisted(() => ({
  upgradeIntlayerPackages: vi.fn(),
  migrateConfigFiles: vi.fn(),
  migrateContentDeclarations: vi.fn(),
  initIntlayer: vi.fn(),
  upgradeMCPConfigs: vi.fn(async () => []),
}));

vi.mock('@intlayer/engine/cli', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/cli')>()),
  ...engine,
}));

const { upgrade } = await import('./upgrade');

const projectRoot = process.cwd();

describe('upgrade', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('migrates the configuration files once the packages are upgraded', async () => {
    await upgrade(projectRoot);

    expect(engine.migrateConfigFiles).toHaveBeenCalledWith(projectRoot, {
      dryRun: undefined,
    });
    expect(
      engine.upgradeIntlayerPackages.mock.invocationCallOrder[0]
    ).toBeLessThan(engine.migrateConfigFiles.mock.invocationCallOrder[0]!);
  });

  it('migrates the content files to the $ syntax after the configuration', async () => {
    await upgrade(projectRoot);

    expect(engine.migrateContentDeclarations).toHaveBeenCalledWith(
      projectRoot,
      { dryRun: undefined }
    );
    expect(engine.migrateConfigFiles.mock.invocationCallOrder[0]).toBeLessThan(
      engine.migrateContentDeclarations.mock.invocationCallOrder[0]!
    );
  });

  it('previews the configuration migration in dry run, and stops there', async () => {
    await upgrade(projectRoot, { dryRun: true });

    expect(engine.migrateConfigFiles).toHaveBeenCalledWith(projectRoot, {
      dryRun: true,
    });
    expect(engine.migrateContentDeclarations).toHaveBeenCalledWith(
      projectRoot,
      { dryRun: true }
    );
    expect(engine.initIntlayer).not.toHaveBeenCalled();
    expect(engine.upgradeMCPConfigs).not.toHaveBeenCalled();
  });
});
