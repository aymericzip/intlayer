import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { parseSync, type Plugin } from 'vite';
import type { BundleChunk } from './dictionaryChunks';
import {
  AWAIT_STARTUP_IDENTIFIER,
  intlayerAwaitEntry,
  shouldAwaitStartupDictionaries,
  supportsTopLevelAwait,
} from './intlayerAwaitEntryPlugin';

const dictionaries = vi.hoisted(() => ({
  current: { home: { key: 'home', importMode: 'dynamic' } } as Record<
    string,
    { key: string; importMode?: string }
  >,
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => dictionaries.current,
}));

const dynamicDictionariesDir = '/app/.intlayer/dynamic_dictionary';
const entryModuleId = '/app/src/main.ts';

const intlayerConfig = {
  build: { dictionariesPreload: true },
  system: { dynamicDictionariesDir },
} as unknown as IntlayerConfig;

const createChunk = (
  fileName: string,
  moduleIds: string[],
  imports: string[] = []
): BundleChunk => ({ fileName, moduleIds, imports });

/** An entry chunk using `binding`, and a dictionary chunk. */
const createChunks = (
  binding: string,
  dictionaryImports: string[] = []
): Record<string, BundleChunk> => ({
  'index.js': createChunk('index.js', [entryModuleId], ['vendor.js']),
  'vendor.js': createChunk('vendor.js', [
    `/app/node_modules/${binding}/dist/esm/index.mjs`,
  ]),
  'home.en.js': createChunk(
    'home.en.js',
    [`${dynamicDictionariesDir}/json/home/en.json`],
    dictionaryImports
  ),
});

const parse = (code: string) => {
  const { program, errors } = parseSync('module.js', code);
  if (errors.length > 0) throw new SyntaxError(errors[0]!.message);
  return program;
};

type Hook = (...parameters: unknown[]) => unknown;
type TransformResult = { code: string } | null;

/** Runs the plugin on an entry module loaded by `importer`. */
const transformEntry = async (
  plugin: Plugin,
  importer: string,
  target: string[] = ['chrome111']
): Promise<TransformResult> => {
  const context = {
    resolve: async () => ({ id: entryModuleId, external: false }),
    parse,
  };
  (plugin.configResolved as unknown as Hook)({ build: { target } });
  await (plugin.resolveId as unknown as { handler: Hook }).handler.call(
    context,
    '/src/main.ts',
    importer
  );

  return (plugin.transform as unknown as { handler: Hook }).handler.call(
    context,
    "import { mount } from './app';\nmount();",
    entryModuleId,
    {}
  ) as TransformResult;
};

describe('supportsTopLevelAwait', () => {
  it('accepts the targets that run it', () => {
    expect(supportsTopLevelAwait(['chrome111', 'safari16.4', 'ios16.4'])).toBe(
      true
    );
    expect(supportsTopLevelAwait('es2022')).toBe(true);
    expect(supportsTopLevelAwait('esnext')).toBe(true);
    expect(supportsTopLevelAwait(false)).toBe(true);
  });

  it('rejects older and unknown targets', () => {
    expect(supportsTopLevelAwait(['chrome111', 'safari14'])).toBe(false);
    expect(supportsTopLevelAwait('es2020')).toBe(false);
    expect(supportsTopLevelAwait('ie11')).toBe(false);
  });
});

describe('shouldAwaitStartupDictionaries', () => {
  const shouldAwait = (chunks: Record<string, BundleChunk>) =>
    shouldAwaitStartupDictionaries(
      chunks['index.js']!,
      chunks,
      dynamicDictionariesDir
    );

  it.each(['svelte', 'lit', 'vanilla', 'solid'])(
    'waits with %s-intlayer',
    (framework) => {
      expect(shouldAwait(createChunks(`${framework}-intlayer`))).toBe(true);
    }
  );

  it('does not wait with React, which keeps the server markup', () => {
    expect(shouldAwait(createChunks('react-intlayer'))).toBe(false);
  });

  it('does not wait for a dictionary chunk importing the entry back', () => {
    expect(shouldAwait(createChunks('svelte-intlayer', ['index.js']))).toBe(
      false
    );
  });
});

describe('intlayerAwaitEntry', () => {
  const dynamicDictionaries = dictionaries.current;

  afterEach(() => {
    dictionaries.current = dynamicDictionaries;
  });

  const renderChunk = (code: string, binding: string): string => {
    const plugin = intlayerAwaitEntry(intlayerConfig);
    const chunks = createChunks(binding);
    const result = (plugin.renderChunk as unknown as Hook).call(
      { parse },
      code,
      chunks['index.js'],
      {},
      { chunks }
    ) as { code: string };
    return result.code;
  };

  it('awaits the dictionaries in the entry module of an HTML page', async () => {
    const result = await transformEntry(
      intlayerAwaitEntry(intlayerConfig),
      '/app/index.html'
    );

    // The bundler must not see a top-level await: it stops merging chunks
    expect(result?.code).toContain(`${AWAIT_STARTUP_IDENTIFIER}(`);
    expect(result?.code).not.toContain('await ');
    expect(renderChunk(result!.code, 'lit-intlayer')).toContain(
      `await ${AWAIT_STARTUP_IDENTIFIER}()`
    );
    expect(renderChunk(result!.code, 'react-intlayer')).not.toContain('await ');
  });

  it.each([
    ['/app/node_modules/lit-intlayer/dist/esm/client/index.mjs', true],
    ['/app/node_modules/lit-intlayer/dist/cjs/client/index.cjs', false],
    ['/app/node_modules/react-intlayer/dist/esm/client/index.mjs', false],
  ])('turns the wait on from %s: %p', (moduleId, isEnabled) => {
    const plugin = intlayerAwaitEntry(intlayerConfig);
    (plugin.configResolved as unknown as Hook)({ build: { target: 'es2022' } });
    const result = (plugin.transform as unknown as { handler: Hook }).handler(
      'export {};',
      moduleId,
      {}
    ) as TransformResult;

    expect(result?.code.includes('enable-startup-loads') ?? false).toBe(
      isEnabled
    );
  });

  it('adds nothing when no dictionary loads dynamically', async () => {
    dictionaries.current = { home: { key: 'home', importMode: 'static' } };
    const plugin = intlayerAwaitEntry(intlayerConfig);

    expect(await transformEntry(plugin, '/app/index.html')).toBeNull();
    expect(
      (plugin.transform as unknown as { handler: Hook }).handler(
        'export {};',
        '/app/node_modules/lit-intlayer/dist/esm/client/index.mjs',
        {}
      )
    ).toBeNull();
  });

  it('drops the wait of an entry module wrapped in a function', () => {
    const wrapped = `const init = () => { ${AWAIT_STARTUP_IDENTIFIER}('__intlayerStartupDictionaries'); };`;

    expect(renderChunk(wrapped, 'lit-intlayer')).toBe(
      'const init = () => { void 0; };'
    );
  });

  it('leaves other modules and older targets alone', async () => {
    expect(
      await transformEntry(intlayerAwaitEntry(intlayerConfig), '/app/a.ts')
    ).toBeNull();
    expect(
      await transformEntry(
        intlayerAwaitEntry(intlayerConfig),
        '/app/index.html',
        ['es2020']
      )
    ).toBeNull();
  });
});
