// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from 'vite';
import { intlayerOptimize } from './intlayerOptimizePlugin';

const BASE_DIR = '/project';
const COMPONENT_PATH = `${BASE_DIR}/src/loadContent.ts`;

/** Merged dictionaries on disk, mutated to mimic `prepareIntlayer`. */
const diskState = vi.hoisted(() => ({
  dictionaries: {} as Record<string, Dictionary>,
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => diskState.dictionaries,
}));

vi.mock('@intlayer/engine/utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/engine/utils')>()),
  buildComponentFilesList: () => [COMPONENT_PATH],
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

/** Runs the Babel transform plugin of `intlayerOptimize` over `sourceCode`. */
const transformComponent = async (
  plugins: unknown[],
  sourceCode: string
): Promise<string> => {
  const transformPlugin = (plugins as Plugin[]).find(
    (plugin) => plugin?.name === 'vite-intlayer-babel-transform'
  );
  const transform = transformPlugin?.transform as unknown as (
    code: string,
    moduleId: string,
    options: { ssr: boolean }
  ) => Promise<{ code: string } | null>;

  const result = await transform(sourceCode, COMPONENT_PATH, { ssr: false });

  return result?.code ?? '';
};

describe('intlayerOptimize', () => {
  beforeEach(() => {
    diskState.dictionaries = {};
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

    const code = await transformComponent(
      plugins,
      [
        "import { getIntlayer } from 'react-intlayer';",
        "export const loadContent = async () => await getIntlayer('fresh-static', 'en');",
      ].join('\n')
    );

    expect(code).toContain('dictionary/fresh-static.json');
    expect(code).not.toContain('dynamic_dictionary/fresh-static');
  });
});
