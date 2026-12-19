import { describe, expect, it, vi } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { parseSync, type Plugin } from 'vite';
import type { BundleChunk } from './dictionaryChunks';
import {
  AWAIT_PRELOADS_IDENTIFIER,
  buildDictionaryChunkDependencies,
  DICTIONARY_CHUNK_PATHS_IDENTIFIER,
  DICTIONARY_PRELOAD_RUNTIME_ID,
  intlayerAwaitPreloads,
  wrapDynamicImports,
} from './intlayerAwaitPreloadsPlugin';

/** Parses a JavaScript module into its ESTree `Program`. */
const parseProgram = (code: string) => parseSync('module.js', code).program;

const dictionaries = vi.hoisted(() => ({
  current: {} as Record<string, { key: string; importMode?: string }>,
}));

vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => dictionaries.current,
}));

const createConfig = (
  importMode: 'static' | 'dynamic' | 'fetch',
  dictionariesPreload = true
): IntlayerConfig =>
  ({
    build: { dictionariesPreload },
    dictionary: { importMode },
    system: {
      dynamicDictionariesDir: '/app/.intlayer/dynamic_dictionary',
      fetchDictionariesDir: '/app/.intlayer/fetch_dictionary',
      dictionariesDir: '/app/.intlayer/dictionary',
      mainDir: '/app/.intlayer/main',
    },
    log: { mode: 'disabled' },
  }) as unknown as IntlayerConfig;

/**
 * Invokes the plugin's `transform` hook with a working `this.parse`, and a
 * `this.resolve` resolving `./X` next to the importer.
 */
const transform = (
  plugin: Plugin,
  code: string,
  moduleId: string,
  options?: { ssr?: boolean }
): Promise<{ code: string } | null> => {
  const { handler } = plugin.transform as unknown as {
    handler: (
      code: string,
      id: string,
      options?: { ssr?: boolean }
    ) => Promise<{ code: string } | null>;
  };

  return handler.call(
    {
      parse: (source: string) => parseProgram(source),
      resolve: async (specifier: string) => ({
        id: `/app/src/${specifier.replace('./', '')}.tsx`,
        external: false,
      }),
    } as never,
    code,
    moduleId,
    options
  );
};

/** Invokes the plugin's `renderChunk` hook. */
const renderChunk = (
  plugin: Plugin,
  code: string,
  chunk: BundleChunk,
  chunks: Record<string, BundleChunk>
): { code: string } | null =>
  (
    plugin.renderChunk as unknown as (
      code: string,
      chunk: BundleChunk,
      outputOptions: unknown,
      meta: { chunks: Record<string, BundleChunk> }
    ) => { code: string } | null
  )(code, chunk, {}, { chunks });

const DYNAMIC_DIR = '/app/.intlayer/dynamic_dictionary';

const outputChunk = (
  fileName: string,
  moduleIds: string[],
  imports: string[] = [],
  facadeModuleId: string | null = null
): BundleChunk => ({ fileName, moduleIds, imports, facadeModuleId });

/**
 * `index.js` lazily imports `Page.tsx`, whose chunk evaluates the `page` entry
 * point. Each locale's JSON sits in a group chunk behind a facade chunk.
 */
const createChunks = (): Record<string, BundleChunk> => {
  const chunks = [
    outputChunk(
      'assets/index.js',
      ['/app/src/main.tsx'],
      ['assets/runtime.js']
    ),
    outputChunk('assets/runtime.js', ['\0rolldown/runtime.js']),
    outputChunk(
      'assets/Page.js',
      ['/app/src/Page.tsx', `${DYNAMIC_DIR}/page.mjs`],
      ['assets/runtime.js'],
      '/app/src/Page.tsx'
    ),
    outputChunk(
      'assets/en.js',
      [],
      ['assets/intlayer-page-en.js'],
      `${DYNAMIC_DIR}/json/page/en.json`
    ),
    outputChunk('assets/intlayer-page-en.js', [
      `${DYNAMIC_DIR}/json/page/en.json`,
    ]),
    outputChunk(
      'assets/fr.js',
      [],
      ['assets/intlayer-page-fr.js'],
      `${DYNAMIC_DIR}/json/page/fr.json`
    ),
    outputChunk('assets/intlayer-page-fr.js', [
      `${DYNAMIC_DIR}/json/page/fr.json`,
    ]),
  ];
  return Object.fromEntries(chunks.map((chunk) => [chunk.fileName, chunk]));
};

const wrap = (code: string) =>
  wrapDynamicImports(code, parseProgram(code), '/app/src/router.ts')?.code;

describe('wrapDynamicImports', () => {
  it('wraps each import() and imports the runtime', () => {
    const code = wrap(
      "export const routes = [() => import('./Home'), () => import('./About')];\n"
    );

    expect(code).toContain(
      `import { awaitDictionaryPreloads as ${AWAIT_PRELOADS_IDENTIFIER} } from '${DICTIONARY_PRELOAD_RUNTIME_ID}';`
    );
    expect(code).toContain(
      `() => ${AWAIT_PRELOADS_IDENTIFIER}(import('./Home'))`
    );
    expect(code).toContain(
      `() => ${AWAIT_PRELOADS_IDENTIFIER}(import('./About'))`
    );
  });

  it('keeps the offsets right after non-ASCII text', () => {
    const code = wrap(
      "const label = 'Généré — 日本語';\nexport const load = () => import('./Page');\n"
    );

    expect(code).toContain(
      `=> ${AWAIT_PRELOADS_IDENTIFIER}(import('./Page'));`
    );
  });

  it('keeps the directive prologue first', () => {
    const code = wrap(
      "'use client';\nexport const load = () => import('./Page');\n"
    );

    expect(code?.startsWith("'use client';\n")).toBe(true);
    expect(code).toContain(`from '${DICTIONARY_PRELOAD_RUNTIME_ID}'`);
  });

  it('wraps only the outermost of nested imports', () => {
    const code = wrap(
      "export const load = () => import(import('./name').then((m) => m.path));\n"
    );

    expect(
      code?.match(new RegExp(`${AWAIT_PRELOADS_IDENTIFIER}\\(`, 'g'))
    ).toHaveLength(1);
  });

  it('returns null without any import()', () => {
    expect(
      wrap("import './side-effect';\nexport const value = 1;\n")
    ).toBeUndefined();
  });
});

describe('intlayerAwaitPreloads', () => {
  dictionaries.current = { landing: { key: 'landing' } };

  it('is opt-out through `build.dictionariesPreload`', () => {
    const enabled = intlayerAwaitPreloads(createConfig('dynamic'));
    const disabled = intlayerAwaitPreloads(createConfig('dynamic', false));

    const applies = (plugin: Plugin, command: 'build' | 'serve') =>
      typeof plugin.apply === 'function' &&
      plugin.apply({}, { command, mode: 'production' });
    expect(applies(enabled, 'build')).toBe(true);
    expect(applies(enabled, 'serve')).toBe(false);
    expect(applies(disabled, 'build')).toBe(false);
  });

  it('serves the runtime as a virtual module', () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));
    const resolveId = plugin.resolveId as (source: string) => string | null;
    const load = plugin.load as (moduleId: string) => string | null;

    const resolvedId = resolveId(DICTIONARY_PRELOAD_RUNTIME_ID);

    expect(resolvedId).toBe(`\0${DICTIONARY_PRELOAD_RUNTIME_ID}`);
    expect(load(resolvedId!)).toContain('export const awaitDictionaryPreloads');
  });

  it('wraps application imports on the client', async () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));

    expect(
      (
        await transform(
          plugin,
          "export const load = () => import('./Page');\n",
          '/app/src/routes.tsx?tsr-split=component'
        )
      )?.code
    ).toContain(`${AWAIT_PRELOADS_IDENTIFIER}(import('./Page'), "`);
  });

  it('transforms after framework compilers, whatever the plugin order', () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));

    // A `.svelte` / `.vue` source only holds parsable `import()`s once its
    // compiler, declared after `intlayer()` in most apps, has run.
    expect((plugin.transform as { order?: string }).order).toBe('post');
  });

  it('leaves the server build alone', async () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));

    expect(
      await transform(
        plugin,
        "export const load = () => import('./Page');\n",
        '/app/src/routes.tsx',
        { ssr: true }
      )
    ).toBeNull();
  });

  it('never wraps the loaders of generated entry points, which would wait on themselves', async () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));

    expect(
      await transform(
        plugin,
        "const content = { en: () => import('./json/landing/en.json') };\nexport default content;\n",
        '/app/.intlayer/dynamic_dictionary/landing.mjs'
      )
    ).toBeNull();
  });

  it('leaves dependencies alone', async () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));

    expect(
      await transform(
        plugin,
        "export const load = () => import('./worker');\n",
        '/app/node_modules/some-package/index.js'
      )
    ).toBeNull();
  });

  it('does nothing when no dictionary loads dynamically', async () => {
    const plugin = intlayerAwaitPreloads(createConfig('static'));

    expect(
      await transform(
        plugin,
        "export const load = () => import('./Page');\n",
        '/app/src/routes.tsx'
      )
    ).toBeNull();
  });

  it('applies to a dictionary made dynamic by its own declaration', async () => {
    dictionaries.current = {
      landing: { key: 'landing', importMode: 'dynamic' },
    };
    const plugin = intlayerAwaitPreloads(createConfig('static'));

    expect(
      (
        await transform(
          plugin,
          "export const load = () => import('./Page');\n",
          '/app/src/routes.tsx'
        )
      )?.code
    ).toContain(AWAIT_PRELOADS_IDENTIFIER);

    dictionaries.current = { landing: { key: 'landing' } };
  });

  it('swaps the build marker for the target dictionary chunks', async () => {
    const plugin = intlayerAwaitPreloads(
      createConfig('dynamic'),
      new Set(['page'])
    );

    const transformed = await transform(
      plugin,
      "export const load = () => import('./Page');\n",
      '/app/src/main.tsx'
    );
    expect(transformed?.code).toMatch(
      /import\('\.\/Page'\), "__intlayerDictionaryChunks:\d+"\)/
    );

    const chunks = createChunks();
    const rendered = renderChunk(
      plugin,
      transformed!.code,
      chunks['assets/index.js']!,
      chunks
    );

    expect(rendered?.code).toContain(
      `const ${DICTIONARY_CHUNK_PATHS_IDENTIFIER} = ["./intlayer-page-en.js","./intlayer-page-fr.js","./Page.js"];`
    );
    expect(rendered?.code).toContain(
      `import('./Page'), [import.meta.url, ${DICTIONARY_CHUNK_PATHS_IDENTIFIER}, {"en":[0],"fr":[1]}, [2]])`
    );
  });

  it('emits each path once per chunk, however many imports name it', async () => {
    const plugin = intlayerAwaitPreloads(
      createConfig('dynamic'),
      new Set(['page'])
    );

    const transformed = await transform(
      plugin,
      "export const load = () => import('./Page');\nexport const reload = () => import('./Page');\n",
      '/app/src/main.tsx'
    );
    const chunks = createChunks();
    const rendered = renderChunk(
      plugin,
      transformed!.code,
      chunks['assets/index.js']!,
      chunks
    );

    expect(rendered?.code.match(/intlayer-page-en\.js/g)).toHaveLength(1);
    expect(
      rendered?.code.match(/\{"en":\[0\],"fr":\[1\]\}, \[2\]\]/g)
    ).toHaveLength(2);
  });

  it('replaces a marker it cannot attribute with undefined', () => {
    const plugin = intlayerAwaitPreloads(createConfig('dynamic'));
    const chunks = createChunks();

    expect(
      renderChunk(
        plugin,
        `x(import('./Page'), "__intlayerDictionaryChunks:99");`,
        chunks['assets/index.js']!,
        chunks
      )?.code
    ).toBe(`x(import('./Page'), void 0);`);
  });
});

describe('buildDictionaryChunkDependencies', () => {
  it('awaits previously evaluated owners without requesting their chunks again', () => {
    const chunks = createChunks();
    chunks['assets/index.js'] = outputChunk(
      'assets/index.js',
      ['/app/src/main.tsx'],
      ['assets/runtime.js', 'assets/Page.js']
    );

    expect(
      buildDictionaryChunkDependencies(
        chunks['assets/index.js']!,
        '/app/src/Page.tsx',
        chunks,
        DYNAMIC_DIR,
        new Set(['page'])
      )
    ).toEqual({ chunksByLocale: {}, entryChunkPaths: ['./Page.js'] });
  });

  it('matches exact split queries before falling back to a unique normalized id', () => {
    const chunks = createChunks();
    const page = chunks['assets/Page.js']!;
    const base = '/app/src/Route.tsx';
    const siblings = {
      'assets/loader.js': outputChunk(
        'assets/loader.js',
        [`${base}?loader`],
        [],
        `${base}?loader`
      ),
      'assets/component.js': {
        ...page,
        fileName: 'assets/component.js',
        moduleIds: [`${base}?component`, `${DYNAMIC_DIR}/page.mjs`],
        facadeModuleId: `${base}?component`,
      },
    };
    const lookup = (id: string) =>
      buildDictionaryChunkDependencies(
        chunks['assets/index.js']!,
        id,
        { ...chunks, ...siblings },
        DYNAMIC_DIR,
        new Set(['page'])
      );
    expect(lookup(`${base}?component`)?.entryChunkPaths).toEqual([
      './component.js',
    ]);
    expect(lookup(`${base}?unknown`)).toBeUndefined();
  });

  it('skips the keys whose entry point got no preload preamble', () => {
    const chunks = createChunks();

    expect(
      buildDictionaryChunkDependencies(
        chunks['assets/index.js']!,
        '/app/src/Page.tsx',
        chunks,
        DYNAMIC_DIR,
        new Set()
      )
    ).toBeUndefined();
  });

  it('makes the paths relative to the importing chunk', () => {
    const chunks = createChunks();
    const nestedImporter = outputChunk('nested/entry.js', [
      '/app/src/main.tsx',
    ]);

    expect(
      buildDictionaryChunkDependencies(
        nestedImporter,
        '/app/src/Page.tsx',
        { ...chunks, 'nested/entry.js': nestedImporter },
        DYNAMIC_DIR,
        new Set(['page'])
      )?.chunksByLocale.en
    ).toEqual(['../assets/intlayer-page-en.js']);
  });
});
