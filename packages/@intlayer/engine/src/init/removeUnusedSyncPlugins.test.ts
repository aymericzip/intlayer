import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { migrateConfigFiles } from './migrateConfig';
import { removeUnusedSyncPlugins } from './removeUnusedSyncPlugins';

const { runPackageInstallMock } = vi.hoisted(() => ({
  runPackageInstallMock: vi.fn(),
}));

vi.mock('./utils/packageManager', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./utils/packageManager')>()),
  runPackageInstall: runPackageInstallMock,
}));

const PLUGIN_PACKAGE = '@intlayer/sync-json-plugin';

const getConfig = (source: string) =>
  `import { syncJSON } from '${PLUGIN_PACKAGE}';

export default { plugins: [syncJSON({ source: '${source}' })] };
`;
const CONVERTIBLE_CONFIG = getConfig('./messages/{{locale}}.json');

describe('removeUnusedSyncPlugins', () => {
  let rootDir: string;

  const write = async (filePath: string, content: string) => {
    await mkdir(dirname(join(rootDir, filePath)), { recursive: true });
    await writeFile(join(rootDir, filePath), content);
  };
  const readPackageJson = async (filePath = 'package.json') =>
    JSON.parse(await readFile(join(rootDir, filePath), 'utf8'));
  const run = async (
    options: { dryRun?: boolean; skipInstall?: boolean } = {}
  ) =>
    removeUnusedSyncPlugins(
      rootDir,
      await migrateConfigFiles(rootDir, { dryRun: options.dryRun }),
      options
    );

  beforeEach(async () => {
    runPackageInstallMock.mockReset();
    rootDir = await mkdtemp(join(tmpdir(), 'intlayer-sync-plugins-'));
    await write(
      'package.json',
      JSON.stringify({
        dependencies: { intlayer: '^10.0.0', [PLUGIN_PACKAGE]: '^10.0.0' },
      })
    );
    await write('intlayer.config.ts', CONVERTIBLE_CONFIG);
  });

  afterEach(() => rm(rootDir, { recursive: true, force: true }));

  it('removes the converted plugin and installs once', async () => {
    const { removals } = await run();

    expect(removals).toHaveLength(1);
    expect((await readPackageJson()).dependencies).toEqual({
      intlayer: '^10.0.0',
    });
    expect(runPackageInstallMock).toHaveBeenCalledTimes(1);
  });

  it('lists the removal without writing in dry run', async () => {
    const { removals } = await run({ dryRun: true });

    expect(removals).toHaveLength(1);
    expect((await readPackageJson()).dependencies).toHaveProperty([
      PLUGIN_PACKAGE,
    ]);
    expect(runPackageInstallMock).not.toHaveBeenCalled();
  });

  it('keeps a plugin that could not be converted', async () => {
    await write('intlayer.config.ts', getConfig('/other/{{locale}}.json'));

    expect((await run()).removals).toEqual([]);
    expect((await readPackageJson()).dependencies).toHaveProperty([
      PLUGIN_PACKAGE,
    ]);
    expect(runPackageInstallMock).not.toHaveBeenCalled();
  });

  it('keeps a plugin that another file still imports', async () => {
    await write('presets/shared.ts', CONVERTIBLE_CONFIG);

    expect((await run()).removals).toEqual([]);
    expect(runPackageInstallMock).not.toHaveBeenCalled();
  });

  it('removes the plugin of every workspace', async () => {
    await write(
      'apps/web/package.json',
      JSON.stringify({ devDependencies: { [PLUGIN_PACKAGE]: '^10.0.0' } })
    );
    await write('apps/web/intlayer.config.ts', CONVERTIBLE_CONFIG);

    expect((await run()).removals).toHaveLength(2);
    expect(
      (await readPackageJson('apps/web/package.json')).devDependencies
    ).toEqual({});
    expect(runPackageInstallMock).toHaveBeenCalledTimes(1);
  });

  it('leaves the install to the user when asked to', async () => {
    expect((await run({ skipInstall: true })).removals).toHaveLength(1);
    expect(runPackageInstallMock).not.toHaveBeenCalled();
  });

  it('reports a failed install', async () => {
    runPackageInstallMock.mockImplementation(() => {
      throw new Error('offline');
    });

    expect((await run()).hasInstallFailed).toBe(true);
  });
});
