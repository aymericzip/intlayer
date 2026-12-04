import type { IntlayerConfig } from '@intlayer/types/config';
import { describe, expect, it } from 'vitest';
import { collectDictionaryChunksByKey } from './dictionaryChunks';
import {
  buildClientDictionaryChunksModule,
  CLIENT_DICTIONARY_CHUNKS_ID,
  createDictionaryImportRegex,
  intlayerSsrChunkPreload,
  readsDynamicDictionary,
} from './intlayerSsrChunkPreloadPlugin';

const dynamicDictionariesDir = '/app/.intlayer/dynamic_dictionary';
const jsonDir = `${dynamicDictionariesDir}/json`;

/** A client bundle with `about` (en, fr) and a qualified `faq`. */
const clientBundle = {
  'assets/about-en.js': {
    type: 'chunk',
    fileName: 'assets/about-en.js',
    imports: ['assets/runtime.js'],
    moduleIds: [`${jsonDir}/about/en.json`],
  },
  'assets/about-fr.js': {
    type: 'chunk',
    fileName: 'assets/about-fr.js',
    imports: ['assets/runtime.js'],
    moduleIds: [`${jsonDir}/about/fr.json`],
  },
  'assets/faq.js': {
    type: 'chunk',
    fileName: 'assets/faq.js',
    imports: [],
    moduleIds: [`${jsonDir}/faq/item/1/en.json`],
  },
  'assets/style.css': { type: 'asset', fileName: 'assets/style.css' },
};

describe('collectDictionaryChunksByKey', () => {
  it('lists the chunks of each plain dictionary per locale', () => {
    expect(
      collectDictionaryChunksByKey(clientBundle, dynamicDictionariesDir, '/')
    ).toEqual({
      about: {
        en: ['/assets/about-en.js', '/assets/runtime.js'],
        fr: ['/assets/about-fr.js', '/assets/runtime.js'],
      },
    });
  });

  it('matches Windows module ids', () => {
    const windowsBundle = {
      'a.js': {
        type: 'chunk',
        fileName: 'a.js',
        imports: [],
        moduleIds: [
          'C:\\app\\.intlayer\\dynamic_dictionary\\json\\about\\en.json',
        ],
      },
    };

    expect(
      collectDictionaryChunksByKey(
        windowsBundle,
        'C:\\app\\.intlayer\\dynamic_dictionary',
        ''
      )
    ).toEqual({ about: { en: ['a.js'] } });
  });
});

describe('readsDynamicDictionary', () => {
  const regex = createDictionaryImportRegex('dictionary');
  const keys = { about: {} };

  it('detects the bundled JSON of a dynamic dictionary', () => {
    expect(
      readsDynamicDictionary(
        'import _dic from "../.intlayer/dictionary/about.json" with { type: "json" };',
        regex,
        keys
      )
    ).toBe(true);
    expect(
      readsDynamicDictionary(
        "import _dic from 'C:\\\\app\\\\.intlayer\\\\dictionary\\\\about.json';",
        regex,
        keys
      )
    ).toBe(true);
  });

  it('ignores static dictionaries and per-locale chunks', () => {
    expect(
      readsDynamicDictionary(
        'import _dic from "../.intlayer/dictionary/home.json";',
        regex,
        keys
      )
    ).toBe(false);
    expect(
      readsDynamicDictionary(
        'import("../.intlayer/dynamic_dictionary/json/about/en.json");',
        regex,
        keys
      )
    ).toBe(false);
  });
});

describe('buildClientDictionaryChunksModule', () => {
  it('assigns the chunks to the global the bindings read', () => {
    expect(
      buildClientDictionaryChunksModule({ about: { en: ['/a.js'] } })
    ).toBe(
      'globalThis.__INTLAYER_CLIENT_DICTIONARY_CHUNKS__={"about":{"en":["/a.js"]}};'
    );
  });
});

describe('intlayerSsrChunkPreload', () => {
  type Hook = (...parameters: unknown[]) => unknown;
  type HandlerHook = { handler: Hook };

  const createPlugin = () =>
    intlayerSsrChunkPreload({
      build: { dictionariesPreload: true },
      system: {
        dictionariesDir: '/app/.intlayer/dictionary',
        dynamicDictionariesDir,
      },
    } as unknown as IntlayerConfig);

  const resolveConfig = (
    plugin: ReturnType<typeof createPlugin>,
    base: string,
    ssr: boolean
  ) => (plugin.configResolved as Hook)({ root: '/app', base, build: { ssr } });

  const serverModule =
    'import _dic from "../.intlayer/dictionary/about.json";\nexport const read = () => _dic;';

  it('registers the client chunks in server modules reading them', () => {
    const clientPlugin = createPlugin();
    resolveConfig(clientPlugin, '/', false);
    (clientPlugin.generateBundle as HandlerHook).handler.call(
      {},
      {},
      clientBundle
    );

    const serverPlugin = createPlugin();
    resolveConfig(serverPlugin, '/', true);
    const transform = (serverPlugin.transform as HandlerHook).handler;

    const result = transform(serverModule, '/app/src/about.tsx', {
      ssr: true,
    }) as { code: string };
    expect(result.code).toBe(
      `${serverModule}\nimport "${CLIENT_DICTIONARY_CHUNKS_ID}";\n`
    );

    // Client modules and modules reading nothing dynamic are left alone.
    expect(transform(serverModule, '/app/src/about.tsx', {})).toBeNull();
    expect(
      transform('export const value = 1;', '/app/src/a.ts', { ssr: true })
    ).toBeNull();

    const resolvedId = (serverPlugin.resolveId as Hook)(
      CLIENT_DICTIONARY_CHUNKS_ID
    );
    expect((serverPlugin.load as Hook)(resolvedId)).toBe(
      buildClientDictionaryChunksModule({
        about: {
          en: ['/assets/about-en.js', '/assets/runtime.js'],
          fr: ['/assets/about-fr.js', '/assets/runtime.js'],
        },
      })
    );
  });

  it('leaves server modules alone when the client has no dynamic chunk', () => {
    const clientPlugin = createPlugin();
    resolveConfig(clientPlugin, '/', false);
    (clientPlugin.generateBundle as HandlerHook).handler.call(
      {},
      {},
      { 'assets/index.js': clientBundle['assets/faq.js'] }
    );

    const transform = (clientPlugin.transform as HandlerHook).handler;
    expect(
      transform(serverModule, '/app/src/about.tsx', { ssr: true })
    ).toBeNull();
  });

  it('keeps file names relative to the public root for a relative base', () => {
    const clientPlugin = createPlugin();
    resolveConfig(clientPlugin, './', false);
    (clientPlugin.generateBundle as HandlerHook).handler.call(
      {},
      {},
      clientBundle
    );

    const resolvedId = (clientPlugin.resolveId as Hook)(
      CLIENT_DICTIONARY_CHUNKS_ID
    );
    expect((clientPlugin.load as Hook)(resolvedId)).toContain(
      '"en":["assets/about-en.js","assets/runtime.js"]'
    );
  });
});
