// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  createCodePlugins,
  type CreateCodePluginsOptions,
} from './esbuildPlugins';

let workspaceRoot: string;

/** Writes a file under the temporary workspace. */
const writeWorkspaceFile = (relativePath: string, content: string): void => {
  const filePath = join(workspaceRoot, relativePath);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content);
};

/** Loads the plugins of the given entries from the temporary workspace. */
const loadPluginNames = async (
  entries: CreateCodePluginsOptions['entries'],
  builderOptions: unknown = {}
): Promise<string[]> => {
  const plugins = await createCodePlugins({
    entries,
    workspaceRoot,
    builderOptions,
    target: { project: 'app', target: 'build' },
    watch: false,
  });

  return plugins.map((plugin) => plugin.name);
};

beforeAll(() => {
  workspaceRoot = mkdtempSync(join(tmpdir(), 'angular-intlayer-plugins-'));

  writeWorkspaceFile(
    'esbuild.plugins.ts',
    `import { suffix } from './plugin-suffix';

const label: string = 'typescript';
export default [
  { name: label, setup() {} },
  { name: \`second\${suffix}\`, setup() {} },
];`
  );
  writeWorkspaceFile('plugin-suffix.ts', `export const suffix = '';`);
  writeWorkspaceFile(
    'filter.plugins.ts',
    `export default { name: 'filter', setup() {}, filter: /^@angular\\// };`
  );
  writeWorkspaceFile(
    'factory.mjs',
    `export default (builderOptions, target) => ({
  name: \`factory:\${builderOptions.mode}:\${target.target}\`,
  setup() {},
});`
  );
  writeWorkspaceFile(
    'options-factory.mjs',
    `export default async (options, builderOptions) => [
  { name: \`options:\${options.flavor}:\${builderOptions.mode}\`, setup() {} },
];`
  );
  writeWorkspaceFile(
    'own-intlayer.ts',
    `const marker: { watch?: boolean; setDefaultWatch(watch: boolean): void } = {
  setDefaultWatch(watch) {
    marker.watch = watch;
  },
};

export default [
  { name: 'own-intlayer', setup() {}, [Symbol.for('angular-intlayer.plugin')]: marker },
];`
  );

  writeWorkspaceFile('invalid.mjs', `export default { name: 'no-setup' };`);
  writeWorkspaceFile(
    'node_modules/esbuild-plugin-fake/package.json',
    JSON.stringify({
      name: 'esbuild-plugin-fake',
      type: 'module',
      exports: { './esbuild': { import: './esbuild.js' } },
    })
  );
  writeWorkspaceFile(
    'node_modules/esbuild-plugin-fake/esbuild.js',
    `export default { name: 'from-package', setup() {} };`
  );
});

afterAll(() => {
  rmSync(workspaceRoot, { recursive: true, force: true });
});

describe('createCodePlugins', () => {
  it('registers the Intlayer plugin when there are no entries', async () => {
    await expect(loadPluginNames(undefined)).resolves.toEqual(['intlayer']);
  });

  it('adds the plugins of a TypeScript file, in order', async () => {
    await expect(loadPluginNames(['./esbuild.plugins.ts'])).resolves.toEqual([
      'intlayer',
      'typescript',
      'second',
    ]);
  });

  it('creates the plugins of a TypeScript file in the main context', async () => {
    const [, plugin] = await createCodePlugins({
      entries: ['./filter.plugins.ts'],
      workspaceRoot,
      builderOptions: {},
      target: undefined,
      watch: false,
    });

    // esbuild rejects a `filter` made in another context.
    expect((plugin as unknown as { filter: unknown }).filter).toBeInstanceOf(
      RegExp
    );
  });

  it('accepts a path without a leading dot', async () => {
    await expect(loadPluginNames(['esbuild.plugins.ts'])).resolves.toEqual([
      'intlayer',
      'typescript',
      'second',
    ]);
  });

  it('calls an exported factory with the builder options and target', async () => {
    await expect(
      loadPluginNames(['./factory.mjs'], { mode: 'serve' })
    ).resolves.toEqual(['intlayer', 'factory:serve:build']);
  });

  it('passes the options of an object entry to the factory', async () => {
    await expect(
      loadPluginNames(
        [{ path: './options-factory.mjs', options: { flavor: 'mint' } }],
        { mode: 'build' }
      )
    ).resolves.toEqual(['intlayer', 'options:mint:build']);
  });

  it('resolves a package specifier', async () => {
    await expect(
      loadPluginNames(['esbuild-plugin-fake/esbuild'])
    ).resolves.toEqual(['intlayer', 'from-package']);
  });

  it('keeps a plugin that sets up Intlayer instead of adding one', async () => {
    await expect(loadPluginNames(['./own-intlayer.ts'])).resolves.toEqual([
      'own-intlayer',
    ]);
  });

  it("gives the builder's watch mode to a plugin that sets up Intlayer", async () => {
    const [plugin] = await createCodePlugins({
      entries: ['./own-intlayer.ts'],
      workspaceRoot,
      builderOptions: {},
      target: undefined,
      watch: true,
    });
    const marker = (plugin as unknown as Record<symbol, { watch?: boolean }>)[
      Symbol.for('angular-intlayer.plugin')
    ];

    expect(marker?.watch).toBe(true);
  });

  it('rejects an entry that cannot be found', async () => {
    await expect(loadPluginNames(['./missing.ts'])).rejects.toThrow(
      "Cannot find the esbuild plugins './missing.ts'"
    );
  });

  it('rejects a module that does not export plugins', async () => {
    await expect(loadPluginNames(['./invalid.mjs'])).rejects.toThrow(
      "'./invalid.mjs' must export an esbuild plugin"
    );
  });
});
