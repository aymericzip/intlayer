// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createPruneContext } from '@intlayer/babel';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from 'vite';
import { intlayerOptimize } from './intlayerOptimizePlugin';

const BASE_DIR = '/project';
const COMPONENT_PATH = `${BASE_DIR}/src/loadContent.ts`;
/** A source of a linked workspace package, outside of the project root. */
const LINKED_COMPONENT_PATH = '/packages/design-system/src/Card.tsx';

/** Merged dictionaries on disk, mutated to mimic `prepareIntlayer`. */
const diskState = vi.hoisted(() => ({
  dictionaries: {} as Record<string, Dictionary>,
  scanCount: 0,
  sourceFiles: [] as string[],
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => diskState.dictionaries,
}));

vi.mock('@intlayer/engine/utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/utils')>()),
  buildComponentFilesList: () => {
    diskState.scanCount += 1;
    return diskState.sourceFiles;
  },
}));

const config = {
  build: { optimize: true, purge: false, minify: false },
  dictionary: { importMode: 'dynamic' },
  editor: { enabled: false },
  liveContent: { enabled: false },
  log: { mode: 'disabled' },
  system: {
    baseDir: BASE_DIR,
    mainDir: `${BASE_DIR}/.intlayer/main`,
    dictionariesDir: `${BASE_DIR}/.intlayer/dictionary`,
    unmergedDictionariesDir: `${BASE_DIR}/.intlayer/unmerged_dictionary`,
    dynamicDictionariesDir: `${BASE_DIR}/.intlayer/dynamic_dictionary`,
    fetchDictionariesDir: `${BASE_DIR}/.intlayer/fetch_dictionary`,
  },
} as unknown as IntlayerConfig;

type TransformHook = {
  filter: { id: RegExp; code: RegExp };
  handler: (
    code: string,
    moduleId: string,
    options: { ssr: boolean }
  ) => Promise<{ code: string } | null>;
};

const findPlugin = (plugins: unknown[], name: string): Plugin =>
  (plugins as Plugin[]).find((plugin) => plugin?.name === name)!;

/** Runs the Babel transform plugin as Vite does: its `filter`, then its hook. */
const transformModule = async (
  plugins: unknown[],
  sourceCode: string,
  moduleId = COMPONENT_PATH
): Promise<string | null> => {
  const { filter, handler } = findPlugin(
    plugins,
    'vite-intlayer-babel-transform'
  ).transform as unknown as TransformHook;
  const result = await handler(sourceCode, moduleId, { ssr: false });

  // The filter only skips modules the hook leaves alone
  if (!filter.id.test(moduleId) || !filter.code.test(sourceCode)) {
    expect(result).toBeNull();
  }

  return result?.code ?? null;
};

const readerOf = (key: string): string =>
  [
    "import { getIntlayer } from 'react-intlayer';",
    `export const loadContent = async () => await getIntlayer('${key}', 'en');`,
  ].join('\n');

const hookReaderOf = (key: string): string =>
  [
    "import { useIntlayer } from 'react-intlayer';",
    `export const useContent = () => useIntlayer('${key}').title;`,
  ].join('\n');

describe('intlayerOptimize', () => {
  beforeEach(() => {
    diskState.dictionaries = {};
    diskState.scanCount = 0;
    diskState.sourceFiles = [COMPONENT_PATH, LINKED_COMPONENT_PATH];
  });

  it('reads import modes of dictionaries built after the plugin is created', async () => {
    // The plugin is created before `prepareIntlayer` runs in the `config` hook
    const plugins = await intlayerOptimize(config, null);

    diskState.dictionaries = {
      'fresh-static': {
        key: 'fresh-static',
        importMode: 'static',
        content: {},
      },
    };

    const code = await transformModule(plugins, readerOf('fresh-static'));

    expect(code).toContain('dictionary/fresh-static.json');
    expect(code).not.toContain('dynamic_dictionary/fresh-static');
  });

  it('binds each dictionary to the entry of its own import mode', async () => {
    diskState.dictionaries = {
      inherited: { key: 'inherited', content: {} },
      bundled: { key: 'bundled', importMode: 'static', content: {} },
      remote: { key: 'remote', importMode: 'fetch', content: {} },
    };
    const plugins = await intlayerOptimize(config, null);

    expect(await transformModule(plugins, hookReaderOf('inherited'))).toContain(
      'dynamic_dictionary/inherited.mjs'
    );
    expect(await transformModule(plugins, hookReaderOf('remote'))).toContain(
      'fetch_dictionary/remote.mjs'
    );

    const bundledCode = await transformModule(plugins, hookReaderOf('bundled'));
    expect(bundledCode).toContain('/dictionary/bundled.json');
    expect(bundledCode).toContain('_useDictionary(');
  });

  it('transforms query-suffixed modules and those of linked packages', async () => {
    diskState.dictionaries = {
      home: { key: 'home', importMode: 'static', content: {} },
    };
    const plugins = await intlayerOptimize(config, null);

    for (const moduleId of [
      `${COMPONENT_PATH}?vue&type=script&setup=true&lang.ts`,
      LINKED_COMPONENT_PATH,
    ]) {
      expect(
        await transformModule(plugins, hookReaderOf('home'), moduleId),
        moduleId
      ).toContain('dictionary/home.json');
    }
  });

  it('leaves alone virtual modules, styles and files outside the project code', async () => {
    const plugins = await intlayerOptimize(config, null);

    for (const moduleId of [
      `\0${COMPONENT_PATH}`,
      `${BASE_DIR}/src/style.css`,
      `${BASE_DIR}/node_modules/library/index.js`,
    ]) {
      expect(
        await transformModule(plugins, hookReaderOf('home'), moduleId)
      ).toBeNull();
    }
  });

  it('empties the dictionaries entry, which the hook filter lets through', async () => {
    const plugins = await intlayerOptimize(config, null);
    const code = await transformModule(
      plugins,
      [
        "import _home from '../dictionary/home.json' with { type: 'json' };",
        "const dictionaries = { 'home': _home };",
        'const getDictionaries = () => dictionaries;',
        'export { getDictionaries };',
        'export default dictionaries;',
      ].join('\n'),
      `${config.system.mainDir}/dictionaries.mjs`
    );

    expect(code).not.toBeNull();
    expect(code).not.toContain('home.json');
  });

  it.each([
    { optimize: undefined, command: 'build', isApplied: true },
    { optimize: true, command: 'build', isApplied: true },
    { optimize: false, command: 'build', isApplied: false },
    { optimize: undefined, command: 'serve', isApplied: false },
    { optimize: true, command: 'serve', isApplied: false },
  ])(
    'with optimize: $optimize, $command applies the build plugins: $isApplied',
    async ({ optimize, command, isApplied }) => {
      const cacheDir = mkdtempSync(join(tmpdir(), 'intlayer-optimize-'));
      const plugins = await intlayerOptimize(
        {
          ...config,
          build: { ...config.build, optimize, purge: true },
          system: { ...config.system, cacheDir },
        },
        createPruneContext()
      );

      for (const name of [
        'vite-intlayer-usage-analyzer',
        'vite-intlayer-babel-transform',
      ]) {
        const apply = findPlugin(plugins, name).apply as unknown as (
          viteConfig: unknown,
          env: { command: string }
        ) => boolean;

        expect(apply({}, { command })).toBe(isApplied);
      }
      rmSync(cacheDir, { recursive: true, force: true });

      // The dev server never reads the sources list: it must not pay the scan
      expect(diskState.scanCount).toBe(0);
    }
  );

  it('analyses the sources once for the environments of a build, again on rebuild', async () => {
    const sourceDir = mkdtempSync(join(tmpdir(), 'intlayer-analysis-'));
    const sourcePath = join(sourceDir, 'Page.tsx');
    diskState.sourceFiles = [sourcePath];

    const pruneContext = createPruneContext();
    const plugins = await intlayerOptimize(config, pruneContext);
    const buildStart = findPlugin(plugins, 'vite-intlayer-usage-analyzer')
      .buildStart as unknown as (this: {
      environment?: { name: string };
    }) => Promise<void>;

    /** Keys known once a build starts with a source reading `key`. */
    const getKeysAfterBuildStart = async (
      key: string,
      environmentName?: string
    ): Promise<string[]> => {
      writeFileSync(sourcePath, hookReaderOf(key));
      await buildStart.call(
        environmentName ? { environment: { name: environmentName } } : {}
      );
      return [...pruneContext.dictionaryKeyToFieldUsageMap.keys()];
    };

    expect(await getKeysAfterBuildStart('first', 'client')).toEqual(['first']);
    expect(await getKeysAfterBuildStart('second', 'ssr')).toEqual(['first']);
    // A watch rebuild
    expect(await getKeysAfterBuildStart('third', 'client')).toEqual([
      'first',
      'third',
    ]);
    // Vite 4 and 5 name no environment
    expect(await getKeysAfterBuildStart('fourth')).toEqual([
      'first',
      'third',
      'fourth',
    ]);

    rmSync(sourceDir, { recursive: true, force: true });
  });
});
