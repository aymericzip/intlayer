import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { NavigationAlias } from '@intlayer/config/navigationAliases';
import webpack from 'webpack';
import { getNavigationRule } from './navigation';

/** Writes `files` (relative path → content) under `rootDir`. */
const writeFiles = (rootDir: string, files: Record<string, string>): void => {
  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = join(rootDir, relativePath);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
  }
};

/** A router whose `navigate` returns its destination. */
const ROUTER_FILES = {
  'node_modules/fake-router/package.json': JSON.stringify({
    name: 'fake-router',
    main: 'index.js',
  }),
  'node_modules/fake-router/index.js': [
    'export const navigate = (to) => to;',
    'export const version = 1;',
  ].join('\n'),
  // Prefixes destinations with `/fr`
  'node_modules/fake-runtime/package.json': JSON.stringify({
    name: 'fake-runtime',
    main: 'index.js',
  }),
  'node_modules/fake-runtime/index.js':
    'export const localizeFunction = (navigate) => (to) => navigate(`/fr${to}`);',
  // A dependency importing the router
  'node_modules/fake-dependency/package.json': JSON.stringify({
    name: 'fake-dependency',
    main: 'index.js',
  }),
  'node_modules/fake-dependency/index.js': [
    "import { navigate } from 'fake-router';",
    "export const dependencyResult = navigate('/about');",
  ].join('\n'),
};

const ALIAS: NavigationAlias = {
  module: 'fake-router',
  exports: { navigate: 'function' },
  runtimeModule: 'fake-runtime',
};

describe('getNavigationRule', () => {
  let projectDir: string;

  beforeAll(() => {
    projectDir = mkdtempSync(join(tmpdir(), 'intlayer-webpack-navigation-'));
    writeFiles(projectDir, {
      ...ROUTER_FILES,
      'src/index.js': [
        "import { navigate, version } from 'fake-router';",
        "export { dependencyResult } from 'fake-dependency';",
        "export const applicationResult = navigate('/about');",
        'export const routerVersion = version;',
      ].join('\n'),
    });
  });

  afterAll(() => {
    rmSync(projectDir, { recursive: true, force: true });
  });

  it('returns no rule without aliases', () => {
    expect(
      getNavigationRule([], join(projectDir, 'generated'))
    ).toBeUndefined();
  });

  it('localizes the router imported by the application only', async () => {
    const rule = getNavigationRule([ALIAS], join(projectDir, 'generated'));

    const stats = await new Promise<webpack.Stats | undefined>(
      (resolve, reject) =>
        webpack(
          {
            mode: 'none',
            context: projectDir,
            entry: './src/index.js',
            target: 'node',
            output: {
              path: join(projectDir, 'dist'),
              filename: 'bundle.js',
              library: { type: 'commonjs2' },
            },
            module: { rules: rule ? [rule] : [] },
          },
          (error, result) => (error ? reject(error) : resolve(result))
        )
    );

    expect(stats?.hasErrors()).toBe(false);

    const bundle = createRequire(import.meta.url)(
      join(projectDir, 'dist/bundle.js')
    );

    expect(bundle.applicationResult).toBe('/fr/about');
    expect(bundle.dependencyResult).toBe('/about');
    // Other exports of the router are kept
    expect(bundle.routerVersion).toBe(1);
  });
});
