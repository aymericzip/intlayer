import { afterEach, describe, expect, it } from 'vitest';
import {
  DICTIONARY_PRELOAD_REGISTRY_KEY,
  DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER,
  PRELOADED_DYNAMIC_KEY,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from './defaultValues/dictionary';
import {
  addDynamicEntryPreload,
  buildDictionaryPreloadRuntime,
  createDynamicEntryFilter,
  DYNAMIC_ENTRY_PATTERN,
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

    expect(result.code).toMatch(/__intlayerLoader\(\)\s*\.then\(/);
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

/** Registry shape the preamble and the runtime share on `globalThis`. */
type PreloadRegistry = {
  nextId: number;
  pending: Map<number, Promise<void>>;
};

type PreloadGlobals = typeof globalThis & {
  window?: unknown;
  [DICTIONARY_PRELOAD_REGISTRY_KEY]?: PreloadRegistry;
};

const preloadGlobals = globalThis as PreloadGlobals;

/** Imports ES module source through a `data:` URL, as a browser would. */
const importSource = <T>(source: string): Promise<T> =>
  import(
    /* @vite-ignore */ `data:text/javascript,${encodeURIComponent(source)}`
  ) as Promise<T>;

/** Promise whose settlement the test drives. */
const createDeferred = <T>() => {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

describe('dictionary preload registry', () => {
  afterEach(() => {
    delete preloadGlobals.window;
    Reflect.deleteProperty(globalThis, DICTIONARY_PRELOAD_REGISTRY_KEY);
  });

  it('registers the preamble load until the dictionary is stored', async () => {
    preloadGlobals.window = {};
    const dictionary = createDeferred<{ key: string }>();
    (globalThis as Record<string, unknown>).__testDictionaryLoad =
      dictionary.promise;

    const entrySource = `const ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER} = {
  'en': () => globalThis.__testDictionaryLoad
};

export default ${DYNAMIC_ENTRY_LOADER_MAP_IDENTIFIER};
`;
    const localeModuleId = `data:text/javascript;base64,${Buffer.from(
      "export const getPreloadLocale = () => 'en';"
    ).toString('base64')}`;
    const { code } = addDynamicEntryPreload(entrySource, localeModuleId);

    const { default: loaderMap } = await importSource<{
      default: Record<string, unknown>;
    }>(code!);
    const registry = preloadGlobals[DICTIONARY_PRELOAD_REGISTRY_KEY]!;

    expect(registry.pending.size).toBe(1);

    dictionary.resolve({ key: 'landing' });
    await Promise.all(registry.pending.values());

    expect(registry.pending.size).toBe(0);
    expect(loaderMap[PRELOADED_DYNAMIC_KEY]).toEqual({
      locale: 'en',
      dictionary: { key: 'landing' },
    });

    delete (globalThis as Record<string, unknown>).__testDictionaryLoad;
  });
});

describe('buildDictionaryPreloadRuntime', () => {
  type PreloadRuntime = {
    awaitDictionaryPreloads: <T>(modulePromise: Promise<T>) => Promise<T>;
  };

  afterEach(() => {
    Reflect.deleteProperty(globalThis, DICTIONARY_PRELOAD_REGISTRY_KEY);
  });

  /** Locale resolver the runtime imports, answering a fixed locale. */
  const localeModuleId = `data:text/javascript;base64,${Buffer.from(
    "export const getPreloadLocale = () => 'fr';"
  ).toString('base64')}`;

  /** Registers a pending preload the way the preamble does. */
  const registerPreload = (registry: PreloadRegistry, preload: Promise<void>) =>
    registry.pending.set(registry.nextId++, preload);

  it('resolves with the module once the preloads started meanwhile settle', async () => {
    const { awaitDictionaryPreloads } = await importSource<PreloadRuntime>(
      buildDictionaryPreloadRuntime(localeModuleId)
    );
    const importedModule = createDeferred<{ page: string }>();
    const dictionaryPreload = createDeferred<void>();
    let resolvedModule: { page: string } | undefined;

    awaitDictionaryPreloads(importedModule.promise).then((value) => {
      resolvedModule = value;
    });

    // The target evaluates: its entry points register their preloads.
    registerPreload(
      preloadGlobals[DICTIONARY_PRELOAD_REGISTRY_KEY]!,
      dictionaryPreload.promise
    );
    importedModule.resolve({ page: 'pricing' });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(resolvedModule).toBeUndefined();

    dictionaryPreload.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(resolvedModule).toEqual({ page: 'pricing' });
  });

  it('ignores preloads registered before the import started', async () => {
    const { awaitDictionaryPreloads } = await importSource<PreloadRuntime>(
      buildDictionaryPreloadRuntime(localeModuleId)
    );
    const registry: PreloadRegistry = { nextId: 0, pending: new Map() };
    preloadGlobals[DICTIONARY_PRELOAD_REGISTRY_KEY] = registry;

    // Another page, preloaded on hover, still waiting for its dictionary.
    registerPreload(registry, new Promise<void>(() => undefined));

    await expect(
      awaitDictionaryPreloads(Promise.resolve({ page: 'pricing' }))
    ).resolves.toEqual({ page: 'pricing' });
  });

  it('requests the browsing locale chunks of the target at once, a single time', async () => {
    const appendedLinks: { rel: string; href: string }[] = [];
    (globalThis as Record<string, unknown>).document = {
      createElement: () => ({}),
      head: {
        appendChild: (link: { rel: string; href: string }) =>
          appendedLinks.push(link),
      },
    };

    try {
      const { awaitDictionaryPreloads } = await importSource<{
        awaitDictionaryPreloads: (
          modulePromise: Promise<unknown>,
          dictionaryChunks: [string, Record<string, string[]>]
        ) => Promise<unknown>;
      }>(buildDictionaryPreloadRuntime(localeModuleId));
      const dictionaryChunks: [string, Record<string, string[]>] = [
        'https://example.com/assets/index.js',
        { en: ['./intlayer-page-en.js'], fr: ['./intlayer-page-fr.js'] },
      ];

      await awaitDictionaryPreloads(Promise.resolve({}), dictionaryChunks);
      await awaitDictionaryPreloads(Promise.resolve({}), dictionaryChunks);

      expect(appendedLinks).toEqual([
        {
          rel: 'modulepreload',
          crossOrigin: '',
          href: 'https://example.com/assets/intlayer-page-fr.js',
        },
      ]);
    } finally {
      delete (globalThis as Record<string, unknown>).document;
    }
  });

  it('rejects with the import failure', async () => {
    const { awaitDictionaryPreloads } = await importSource<PreloadRuntime>(
      buildDictionaryPreloadRuntime(localeModuleId)
    );
    const failure = new Error('chunk failed to load');

    await expect(awaitDictionaryPreloads(Promise.reject(failure))).rejects.toBe(
      failure
    );
  });
});
