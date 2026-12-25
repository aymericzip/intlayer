import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const engine = vi.hoisted(() => ({
  upgradeIntlayerPackages: vi.fn(),
  migrateConfigFiles: vi.fn(),
  migrateContentDeclarations: vi.fn(),
  removeUnusedSyncPlugins: vi.fn(async () => ({
    removals: [],
    hasInstallFailed: false,
  })),
  initIntlayer: vi.fn(),
  upgradeMCPConfigs: vi.fn(async () => []),
  upgradeSkills: vi.fn(async () => ({
    installedSkillDirectories: [],
    outdatedSkillDirectories: [],
    failedReferenceUrls: [],
  })),
}));

vi.mock('@intlayer/engine/cli', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/cli')>()),
  ...engine,
}));

const { upgrade, V10_MANUAL_CHANGES_DOC_URL } = await import('./upgrade');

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

  it('removes the converted sync plugins after the configuration', async () => {
    const configResults = [
      { movedKeys: [], removedPackages: ['@intlayer/sync-json-plugin'] },
    ];
    engine.migrateConfigFiles.mockResolvedValueOnce(configResults);

    await upgrade(projectRoot);

    expect(engine.removeUnusedSyncPlugins).toHaveBeenCalledWith(
      projectRoot,
      configResults,
      { dryRun: undefined, skipInstall: false }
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
    expect(engine.upgradeSkills).toHaveBeenCalledWith(projectRoot, {
      dryRun: true,
    });
  });

  it('upgrades the installed skills', async () => {
    await upgrade(projectRoot);

    expect(engine.upgradeSkills).toHaveBeenCalledWith(projectRoot, {
      dryRun: false,
    });
  });

  describe('failed package upgrade', () => {
    afterEach(() => {
      // `undefined` does not reset it in Bun
      process.exitCode = 0;
    });

    it('migrates nothing when the versions could not be fetched', async () => {
      engine.upgradeIntlayerPackages.mockResolvedValueOnce({
        packageJsonDependencies: [],
        upgrades: [],
        removals: [],
        failure: 'versions-not-found',
      });

      await upgrade(projectRoot);

      expect(process.exitCode).toBe(1);
      expect(engine.migrateConfigFiles).not.toHaveBeenCalled();
      expect(engine.migrateContentDeclarations).not.toHaveBeenCalled();
      expect(engine.initIntlayer).not.toHaveBeenCalled();
    });

    it('does not announce a success when the install failed', async () => {
      engine.upgradeIntlayerPackages.mockResolvedValueOnce({
        packageJsonDependencies: [],
        upgrades: [{ currentRange: '^9.5.6', nextRange: '^10.0.0' }],
        removals: [],
        failure: 'install-failed',
      });
      const logSpies = (['info', 'warn', 'log'] as const).map((method) =>
        vi.spyOn(console, method).mockImplementation(() => {})
      );

      await upgrade(projectRoot);

      const logs = logSpies.flatMap((spy) => spy.mock.calls.flat()).join('\n');
      for (const spy of logSpies) spy.mockRestore();

      expect(process.exitCode).toBe(1);
      // The package.json files hold the v10 ranges: the files follow them
      expect(engine.migrateConfigFiles).toHaveBeenCalled();
      expect(logs).not.toContain('Upgraded to Intlayer v10');
      expect(logs).toContain('the packages are not installed');
    });
  });

  describe('v10 migration guide', () => {
    /** Every line the upgrade logged, colors left in. */
    const runAndCollectLogs = async (dryRun?: boolean): Promise<string> => {
      const logSpy = vi.spyOn(console, 'info').mockImplementation(() => {});

      try {
        await upgrade(projectRoot, { dryRun });
        return logSpy.mock.calls.flat().join('\n');
      } finally {
        logSpy.mockRestore();
      }
    };

    it('points to the changes to make by hand after a v9 → v10 upgrade', async () => {
      engine.upgradeIntlayerPackages.mockResolvedValueOnce({
        packageJsonDependencies: [],
        upgrades: [{ currentRange: '^9.5.6', nextRange: '^10.0.0' }],
        removals: [],
      });

      expect(await runAndCollectLogs()).toContain(V10_MANUAL_CHANGES_DOC_URL);
    });

    it('points to them when content files were converted, dry run included', async () => {
      engine.migrateContentDeclarations.mockResolvedValueOnce({
        convertedFilePaths: ['/project/app.content.json'],
        reformattedFilePaths: [],
        scriptNodes: [],
      });

      expect(await runAndCollectLogs(true)).toContain(
        V10_MANUAL_CHANGES_DOC_URL
      );
    });

    it('stays silent when the project was already on v10', async () => {
      engine.upgradeIntlayerPackages.mockResolvedValueOnce({
        packageJsonDependencies: [],
        upgrades: [{ currentRange: '^10.0.0', nextRange: '^10.1.0' }],
        removals: [],
      });
      engine.migrateConfigFiles.mockResolvedValueOnce([
        { movedKeys: [], skippedKeys: [], notes: [], removedPackages: [] },
      ]);

      expect(await runAndCollectLogs()).not.toContain(
        V10_MANUAL_CHANGES_DOC_URL
      );
    });
  });
});
