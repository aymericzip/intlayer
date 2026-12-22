import { afterEach, describe, expect, it, vi } from 'bun:test';
import {
  DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER,
  PRELOADED_DYNAMIC_KEY,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from './defaultValues/dictionary';
import {
  addDynamicEntryAwait,
  addDynamicEntryPreload,
  buildDictionaryPreloadRuntime,
  createDynamicEntryFilter,
  DYNAMIC_ENTRY_PATTERN,
  type DictionaryChunkDependencies,
  PRELOAD_MODULE_SPECIFIER,
  resolvePreloadModuleId,
} from './dictionaryPreload';

/** Source a generated plain dynamic entry point has, for one key. */
const generatedEntry = `const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} = {
  'en': () => import('./json/landing/en.json').then(m => m.default),
  'fr': () => import('./json/landing/fr.json').then(m => m.default)
};

export default ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER};
`;

/** Stands in for the plugin-resolved absolute id of the locale resolver. */
const preloadModuleId =
  '/app/node_modules/@intlayer/core/dist/esm/localization/index.mjs';

describe('DYNAMIC_ENTRY_PATTERN', () => {
  it('captures the key of a generated entry point', () => {
    const match = DYNAMIC_ENTRY_PATTERN.exec(
      '/app/.intlayer/dynamic/landing.mjs'
    );

    expect(match?.groups?.key).toBe('landing');
  });

  it('does not match the per-locale JSON chunks', () => {
    expect(
      DYNAMIC_ENTRY_PATTERN.test('/app/.intlayer/dynamic/json/landing/en.json')
    ).toBe(false);
  });
});

describe('createDynamicEntryFilter', () => {
  const filter = createDynamicEntryFilter('/app/.intlayer/dynamic_dictionary');

  it('matches a generated entry point', () => {
    expect(filter.test('/app/.intlayer/dynamic_dictionary/landing.mjs')).toBe(
      true
    );
  });

  it('matches the same path with Windows separators', () => {
    expect(
      filter.test('C:\\app\\.intlayer\\dynamic_dictionary\\landing.mjs')
    ).toBe(true);
  });

  it('does not match the per-locale JSON chunks', () => {
    expect(
      filter.test('/app/.intlayer/dynamic_dictionary/json/landing/en.json')
    ).toBe(false);
  });

  it('does not match unrelated modules of the build', () => {
    expect(filter.test('/app/node_modules/some-package/index.mjs')).toBe(false);
  });
});

describe('resolvePreloadModuleId', () => {
  const PACKAGE_ROOT = '/repo/packages/@intlayer/core';

  /**
   * Stands in for `require` / `createRequire(…)`: resolves the manifest to a
   * fixed path and reads it from the supplied `exports` map. `resolve` throws on
   * anything but the manifest unless a fallback is expected, so a test relying
   * on the `require` condition has to say so.
   */
  const createRequireStub = (
    exports: Record<string, unknown>,
    fallback?: string
  ) => {
    const requireStub = ((request: string) => {
      if (request === `${PACKAGE_ROOT}/package.json`) return { exports };
      throw new Error(`unexpected require: ${request}`);
    }) as unknown as NodeRequire;

    requireStub.resolve = ((request: string) => {
      if (request === '@intlayer/core/package.json') {
        return `${PACKAGE_ROOT}/package.json`;
      }
      if (request === PRELOAD_MODULE_SPECIFIER && fallback) return fallback;
      throw new Error(`unexpected resolve: ${request}`);
    }) as unknown as NodeRequire['resolve'];

    return requireStub;
  };

  it('resolves the ESM build rather than the CommonJS one', () => {
    // `require.resolve` would apply the `require` condition and pull the
    // CommonJS build into a browser bundle, next to the ESM copy.
    const requireStub = createRequireStub({
      './localization': {
        require: './dist/cjs/localization/index.cjs',
        import: './dist/esm/localization/index.mjs',
      },
    });

    expect(resolvePreloadModuleId(requireStub)).toBe(
      `${PACKAGE_ROOT}/dist/esm/localization/index.mjs`
    );
  });

  it('accepts a subpath exported as a bare string', () => {
    const requireStub = createRequireStub({
      './localization': './dist/esm/localization/index.mjs',
    });

    expect(resolvePreloadModuleId(requireStub)).toBe(
      `${PACKAGE_ROOT}/dist/esm/localization/index.mjs`
    );
  });

  it('falls back to the standard resolution when no ESM entry is declared', () => {
    const requireStub = createRequireStub(
      { './localization': { require: './dist/cjs/localization/index.cjs' } },
      `${PACKAGE_ROOT}/dist/cjs/localization/index.cjs`
    );

    expect(resolvePreloadModuleId(requireStub)).toBe(
      `${PACKAGE_ROOT}/dist/cjs/localization/index.cjs`
    );
  });
});

describe('addDynamicEntryPreload', () => {
  it('appends a preload that records the resolved locale', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code).toContain('const __intlayerLoad = __intlayerLoader();');
    expect(result.code).toMatch(/__intlayerLoad\.then\(/);
    expect(result.code).toContain(PRELOADED_DYNAMIC_KEY);
  });

  // Awaiting would make the entry point an async module and hold up every
  // chunk importing it, which permanently strands a `React.lazy` boundary
  // resolving during hydration on its fallback.
  it('never awaits at the top level, so the entry point stays synchronous', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code).not.toContain('await ');
  });

  it('imports the locale resolver through the id the plugin resolved, never a bare specifier', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code).toContain(`from '${preloadModuleId}'`);
    expect(result.code).not.toContain(`from '${PRELOAD_MODULE_SPECIFIER}'`);
  });

  it('keeps the generated source intact, since the preamble mutates its binding', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code).toContain(
      `export default ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER};`
    );
    expect(result.code).toContain(
      "'fr': () => import('./json/landing/fr.json')"
    );
  });

  it('requests a single locale, never the whole loader map', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code?.match(/__intlayerLoader\(\)/g)).toHaveLength(1);
    expect(result.code).toContain(
      `${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}[__intlayerLocale]`
    );
  });

  it('guards the preload so a server bundle keeps its synchronous shape', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code).toContain("typeof window !== 'undefined'");
  });

  it('swallows a failed load so a missing dictionary cannot break the chunk', () => {
    const result = addDynamicEntryPreload(generatedEntry, preloadModuleId);

    expect(result.code).toContain('() => undefined');
  });

  it('serves its pending load to a reader instead of starting another one', async () => {
    const asModule = (source: string) =>
      `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
    const dictionary = createDeferred<string>();
    const originalLoader = vi.fn(() => dictionary.promise);
    vi.stubGlobal('window', {});
    vi.stubGlobal('testLoader', originalLoader);
    const localeModule = asModule(
      "export const getPreloadLocale = () => 'fr';"
    );
    const entry = `const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} = {
  'fr': () => globalThis.testLoader()
};

export default ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER};
`;
    const { code } = addDynamicEntryPreload(entry, localeModule);
    const { default: loaderMap } = await import(
      /* @vite-ignore */ asModule(code!)
    );
    const preloadedLoader = loaderMap.fr;

    // A render reading the loader map while the preload is pending
    const readerLoad = loaderMap.fr();
    dictionary.resolve('bonjour');

    await expect(readerLoad).resolves.toBe('bonjour');
    expect(originalLoader).toHaveBeenCalledTimes(1);

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(loaderMap.fr).not.toBe(preloadedLoader);
    expect(loaderMap[PRELOADED_DYNAMIC_KEY]).toEqual({
      locale: 'fr',
      dictionary: 'bonjour',
    });
    vi.unstubAllGlobals();
  });

  it('skips qualified entry points, whose loaders are a per-locale tree', () => {
    const qualifiedEntry = `const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} = {
  '${QUALIFIER_DYNAMIC_TYPES_KEY}': ["variant"],
  'en': { promo: () => import('./json/landing/promo/en.json') }
};

export default ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER};
`;

    expect(addDynamicEntryPreload(qualifiedEntry, preloadModuleId)).toEqual({
      skipped: 'qualified',
    });
  });

  it('skips an entry point whose generated shape it does not recognise', () => {
    const result = addDynamicEntryPreload(
      'export default { en: () => import("./json/landing/en.json") };',
      preloadModuleId
    );

    expect(result).toEqual({ skipped: 'unrecognized-shape' });
  });
});

type PreloadRuntime = {
  registerDictionaryPreload: (
    chunkUrl: string,
    loaderMap: Record<string, unknown>,
    isRemote?: boolean
  ) => void;
  registerDictionaryReadPreload: (
    chunkUrl: string,
    loaderMap: Record<string, unknown>,
    dictionaryKey: string,
    localeOrSelector?: unknown
  ) => void;
  awaitStartupDictionaries: () => Promise<unknown> | undefined;
  enableStartupLoads: () => void;
  awaitDictionaryPreloads: <T>(
    modulePromise: Promise<T>,
    dependencies?: DictionaryChunkDependencies
  ) => Promise<T>;
};

const baseUrl = 'https://example.com/assets/main.js';
const targetUrl = new URL('./target.js', baseUrl).href;
const dependencies: DictionaryChunkDependencies = [
  baseUrl,
  ['./target.js'],
  {},
  [0],
];

let moduleIndex = 0;
/** Imports an isolated copy of the generated runtime, as an ES module. */
const createRuntime = async (): Promise<PreloadRuntime> => {
  const asModule = (source: string) =>
    `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
  const localeModule = asModule(
    'export const getPreloadLocale = () => globalThis.testPreloadLocale;'
  );
  // Stand-in resolving a read to the loader its variant names
  const dynamicReadModule = asModule(
    `export const setDictionaryLocaleLoader = (loader) => { globalThis.testLocaleLoader = loader; };
export const resolveDictionaryRead = ({ localeOrSelector, contextLocale }) => ({ locale: contextLocale, selector: localeOrSelector });
export const getDynamicChunks = (loaderMap, key, locale, selector) => {
  const loader = loaderMap[locale][selector?.variant ?? 'default'];
  return [{ loader, preloaded: loader.loaded }];
};`
  );
  const runtime = buildDictionaryPreloadRuntime(
    localeModule,
    dynamicReadModule
  );
  vi.stubGlobal('window', {});
  vi.stubGlobal('document', {});
  vi.stubGlobal('testPreloadLocale', 'fr');
  return import(/* @vite-ignore */ asModule(`${runtime}\n// ${++moduleIndex}`));
};

/** Promise whose settlement the test controls. */
const createDeferred = <T>() => {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

describe('addDynamicEntryAwait', () => {
  const runtimeSpecifier =
    '../../node_modules/react-intlayer/dist/esm/client/dynamicEntry.mjs';

  it('awaits the runtime for the entry key after the generated source', () => {
    const { code, skipped } = addDynamicEntryAwait(
      generatedEntry,
      runtimeSpecifier,
      'landing'
    );

    expect(skipped).toBeUndefined();
    expect(code).toContain(
      `import { awaitDynamicEntry as __intlayerAwaitDynamicEntry } from ${JSON.stringify(runtimeSpecifier)};`
    );
    expect(code).toContain(generatedEntry);
    expect(
      code
        ?.trimEnd()
        .endsWith(
          `await __intlayerAwaitDynamicEntry(${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}, "landing");`
        )
    ).toBe(true);
  });

  it('calls the runtime of a qualified entry point without awaiting it', () => {
    const qualifiedEntry = `const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} = { '${QUALIFIER_DYNAMIC_TYPES_KEY}': {} };`;

    const { code, skipped } = addDynamicEntryAwait(
      qualifiedEntry,
      runtimeSpecifier,
      'faq'
    );

    expect(skipped).toBeUndefined();
    expect(code).toContain(qualifiedEntry);
    expect(code).not.toContain('await __intlayerAwaitDynamicEntry');
    expect(code?.trimEnd()).toMatch(
      new RegExp(
        `\\n__intlayerAwaitDynamicEntry\\(${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER}, "faq"\\);$`
      )
    );
  });

  it('leaves an unrecognized shape alone', () => {
    expect(
      addDynamicEntryAwait('export default {};', runtimeSpecifier, 'landing')
    ).toEqual({ skipped: 'unrecognized-shape' });
  });
});

describe('buildDictionaryPreloadRuntime', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('waits for an existing hover preload and starts the dictionary only once', async () => {
    const runtime = await createRuntime();
    const dictionary = createDeferred<string>();
    const loaders = { fr: vi.fn(() => dictionary.promise) };
    runtime.registerDictionaryPreload(targetUrl, loaders);

    let ready = false;
    const load = runtime
      .awaitDictionaryPreloads(Promise.resolve('page'), dependencies)
      .then((value) => {
        ready = true;
        return value;
      });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(ready).toBe(false);
    dictionary.resolve('bonjour');
    await expect(load).resolves.toBe('page');
    await runtime.awaitDictionaryPreloads(
      Promise.resolve('page'),
      dependencies
    );
    expect(loaders).toHaveProperty(PRELOADED_DYNAMIC_KEY, {
      locale: 'fr',
      dictionary: 'bonjour',
    });
    expect(loaders.fr).toHaveBeenCalledTimes(1);
  });

  it('ignores unrelated concurrent imports, including an import with no dictionaries', async () => {
    const runtime = await createRuntime();
    const module = createDeferred<string>();
    const target = runtime.awaitDictionaryPreloads(
      module.promise,
      dependencies
    );
    runtime.registerDictionaryPreload(new URL('hover.js', baseUrl).href, {
      fr: () => new Promise(() => undefined),
    });
    runtime.registerDictionaryPreload(targetUrl, { fr: async () => 'bonjour' });
    module.resolve('target');
    await expect(target).resolves.toBe('target');
    const unrelated = Promise.resolve('unrelated');
    expect(runtime.awaitDictionaryPreloads(unrelated)).toBe(unrelated);
  });

  it('warms every loader in a shared chunk and ignores a superseded locale result', async () => {
    const runtime = await createRuntime();
    const french = createDeferred<string>();
    const english = createDeferred<string>();
    const loaders = { en: () => english.promise, fr: () => french.promise };
    const second = {
      en: vi.fn(async () => 'second'),
      fr: async () => 'deuxième',
    };
    runtime.registerDictionaryPreload(targetUrl, loaders);
    runtime.registerDictionaryPreload(targetUrl, second);
    vi.stubGlobal('testPreloadLocale', 'en');
    const ready = runtime.awaitDictionaryPreloads(
      Promise.resolve({}),
      dependencies
    );
    english.resolve('hello');
    await ready;
    french.resolve('bonjour');
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(loaders).toHaveProperty(PRELOADED_DYNAMIC_KEY, {
      locale: 'en',
      dictionary: 'hello',
    });
    expect(second.en).toHaveBeenCalledTimes(1);
  });

  it('requests the current locale chunks once, through the shared path table', async () => {
    const runtime = await createRuntime();
    const appendChild = vi.fn();
    vi.stubGlobal('document', {
      createElement: () => ({}),
      head: { appendChild },
    });
    const chunkDependencies: DictionaryChunkDependencies = [
      baseUrl,
      ['./en.js', './fr.js'],
      { en: [0], fr: [1] },
      [],
    ];

    for (let call = 0; call < 2; call++) {
      await runtime.awaitDictionaryPreloads(
        Promise.resolve({}),
        chunkDependencies
      );
    }

    expect(appendChild).toHaveBeenCalledTimes(1);
    expect(appendChild).toHaveBeenCalledWith({
      rel: 'modulepreload',
      crossOrigin: '',
      href: new URL('./fr.js', baseUrl).href,
    });
  });

  it('serves its pending load to a reader instead of starting another one', async () => {
    const runtime = await createRuntime();
    const dictionary = createDeferred<string>();
    const originalLoader = vi.fn(() => dictionary.promise);
    const loaders: Record<string, unknown> = { fr: originalLoader };
    runtime.registerDictionaryPreload(targetUrl, loaders);

    // A render reading the loader map while the preload is pending
    const readerLoad = (loaders.fr as () => Promise<string>)();
    dictionary.resolve('bonjour');

    await expect(readerLoad).resolves.toBe('bonjour');
    expect(originalLoader).toHaveBeenCalledTimes(1);

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(loaders.fr).toBe(originalLoader);
  });

  it('holds the page entry until its bundled dictionaries are loaded', async () => {
    const runtime = await createRuntime();
    const dictionary = createDeferred<string>();
    const loaders = { fr: () => dictionary.promise };
    runtime.registerDictionaryPreload(targetUrl, loaders);
    // A live server never holds up the page
    runtime.registerDictionaryPreload(
      targetUrl,
      { fr: () => new Promise(() => undefined) },
      true
    );

    // Bindings that keep the server markup never enable the wait
    expect(runtime.awaitStartupDictionaries()).toBeUndefined();

    runtime.enableStartupLoads();
    const startup = runtime.awaitStartupDictionaries();
    dictionary.resolve('bonjour');
    await startup;

    expect(loaders).toHaveProperty(PRELOADED_DYNAMIC_KEY, {
      locale: 'fr',
      dictionary: 'bonjour',
    });
    expect(runtime.awaitStartupDictionaries()).toBeUndefined();
  });

  it('keeps the chunk of a preloaded read on its loader, for the page and lazy imports', async () => {
    const runtime = await createRuntime();
    runtime.enableStartupLoads();
    const createLoader = () => vi.fn(async () => 'bonjour');
    const loaders = { fr: { default: createLoader(), promo: createLoader() } };
    runtime.registerDictionaryReadPreload(targetUrl, loaders, 'hero', {
      variant: 'promo',
    });
    await runtime.awaitDictionaryPreloads(Promise.resolve({}), dependencies);

    expect(loaders.fr.promo).toHaveProperty('loaded', 'bonjour');
    expect(loaders.fr.default).not.toHaveBeenCalled();
    expect(runtime.awaitStartupDictionaries()).toBeUndefined();
  });

  it('lets the reader retry failed dictionary loads and preserves import failures', async () => {
    const runtime = await createRuntime();
    const loaders = {
      fr: vi
        .fn()
        .mockRejectedValueOnce(new Error('dictionary'))
        .mockResolvedValue('bonjour'),
    };
    runtime.registerDictionaryPreload(targetUrl, loaders);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await runtime.awaitDictionaryPreloads(Promise.resolve({}), dependencies);
    expect(loaders).toHaveProperty(PRELOADED_DYNAMIC_KEY, {
      locale: 'fr',
      dictionary: 'bonjour',
    });
    const error = new Error('module');
    await expect(
      runtime.awaitDictionaryPreloads(Promise.reject(error), dependencies)
    ).rejects.toBe(error);
  });
});
