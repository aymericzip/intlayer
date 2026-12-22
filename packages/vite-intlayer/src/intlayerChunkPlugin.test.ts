import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  type ChunkingContext,
  createDictionaryModuleParser,
  createQualifiedChunkDetector,
  intlayerChunk,
  type ModuleGraphNode,
  resolveBoundaries,
  resolveBoundaryDominators,
  resolveDictionaryGroupScope,
  toBoundaryName,
} from './intlayerChunkPlugin';

/**
 * Builds a `ChunkingContext` over a literal module graph.
 *
 * Each entry declares only the edges pointing *at* it, mirroring what Rolldown
 * exposes: `importers` for static `import`, `dynamicImporters` for `import()`.
 */
const createContext = (
  graph: Record<string, Partial<ModuleGraphNode>>
): ChunkingContext => ({
  getModuleInfo: (moduleId) => {
    const node = graph[moduleId];
    if (!node) return null;
    return {
      id: moduleId,
      isEntry: node.isEntry ?? false,
      importers: node.importers ?? [],
      dynamicImporters: node.dynamicImporters ?? [],
    };
  },
});

describe('createDictionaryModuleParser', () => {
  const DYNAMIC_DICTIONARIES_DIR = '/app/.intlayer/dynamic_dictionary';
  const parseDictionaryModule = createDictionaryModuleParser(
    DYNAMIC_DICTIONARIES_DIR
  );

  it('reads the key and locale of a dynamic dictionary', () => {
    expect(
      parseDictionaryModule(
        `${DYNAMIC_DICTIONARIES_DIR}/json/landing-page/en.json`
      )
    ).toEqual({ key: 'landing-page', locale: 'en' });
  });

  it('reads a region-qualified locale', () => {
    expect(
      parseDictionaryModule(
        `${DYNAMIC_DICTIONARIES_DIR}/json/landing-page/en-GB.json`
      )?.locale
    ).toBe('en-GB');
  });

  it('reads a qualified dictionary nested by dimension', () => {
    expect(
      parseDictionaryModule(
        `${DYNAMIC_DICTIONARIES_DIR}/json/products/shoes/premium/fr.json`
      )
    ).toEqual({ key: 'products', locale: 'fr' });
  });

  it('normalizes a Windows module id', () => {
    const parseWindowsModule = createDictionaryModuleParser(
      'C:/app/.intlayer/dynamic_dictionary'
    );

    expect(
      parseWindowsModule(
        'C:\\app\\.intlayer\\dynamic_dictionary\\json\\landing-page\\en.json'
      )
    ).toEqual({ key: 'landing-page', locale: 'en' });
  });

  it('ignores the generated entry point next to the chunks', () => {
    expect(
      parseDictionaryModule(`${DYNAMIC_DICTIONARIES_DIR}/landing-page.mjs`)
    ).toBeNull();
  });

  it('ignores an application file mirroring the dictionary layout', () => {
    expect(
      parseDictionaryModule('/app/src/json/landing-page/en.json')
    ).toBeNull();
  });

  it('ignores files outside the per-locale layout', () => {
    expect(
      parseDictionaryModule('/app/src/components/Hero/hero.json')
    ).toBeNull();
  });
});

describe('createQualifiedChunkDetector', () => {
  const DYNAMIC_DICTIONARIES_DIR = '/app/.intlayer/dynamic_dictionary';
  /** `blog` is a collection (entry subdirectories), `home` a plain key. */
  const isQualifiedChunk = createQualifiedChunkDetector(
    DYNAMIC_DICTIONARIES_DIR,
    (keyDirectory) => keyDirectory.endsWith('/json/blog')
  );

  it('flags an entry chunk nested by dimension', () => {
    expect(
      isQualifiedChunk(`${DYNAMIC_DICTIONARIES_DIR}/json/blog/42/fr.json`)
    ).toBe(true);
  });

  it('flags the metadata index of a collection', () => {
    expect(
      isQualifiedChunk(`${DYNAMIC_DICTIONARIES_DIR}/json/blog/fr.json`)
    ).toBe(true);
  });

  it('leaves a plain dictionary chunk groupable', () => {
    expect(
      isQualifiedChunk(`${DYNAMIC_DICTIONARIES_DIR}/json/home/fr.json`)
    ).toBe(false);
  });

  it('ignores modules outside the dictionaries layout', () => {
    expect(isQualifiedChunk('/app/src/json/blog/42/fr.json')).toBe(false);
  });
});

describe('toBoundaryName', () => {
  it('derives a readable name from the module basename', () => {
    expect(toBoundaryName('/app/src/LandingPage/FeaturesSection.tsx')).toMatch(
      /^FeaturesSection-[a-z0-9]+$/
    );
  });

  it('keeps boundaries sharing a basename distinct', () => {
    const first = toBoundaryName('/app/src/pages/blog/index.tsx');
    const second = toBoundaryName('/app/src/pages/docs/index.tsx');

    expect(first).not.toBe(second);
  });

  it('is stable across calls', () => {
    const id = '/app/src/pages/blog/index.tsx';
    expect(toBoundaryName(id)).toBe(toBoundaryName(id));
  });
});

describe('resolveBoundaries', () => {
  const JSON_ID = '/app/.intlayer/dynamic_dictionary/json/hero/en.json';
  const LOADER_ID = '/app/.intlayer/dynamic_dictionary/hero.mjs';

  it('walks past the loader map to the lazily imported section', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/HeroSection.tsx'] },
      // Reached through `import()`, so it opens its own chunk.
      '/app/src/HeroSection.tsx': {
        dynamicImporters: ['/app/src/Landing.tsx'],
      },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual([
      '/app/src/HeroSection.tsx',
    ]);
  });

  it('climbs through statically imported components to the boundary', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/Title.tsx'] },
      '/app/src/Title.tsx': { importers: ['/app/src/HeroSection.tsx'] },
      '/app/src/HeroSection.tsx': {
        dynamicImporters: ['/app/src/Landing.tsx'],
      },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual([
      '/app/src/HeroSection.tsx',
    ]);
  });

  it('reports every boundary when two Suspense sections share a dictionary', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: {
        importers: ['/app/src/SectionA.tsx', '/app/src/SectionB.tsx'],
      },
      '/app/src/SectionA.tsx': { dynamicImporters: ['/app/src/Landing.tsx'] },
      '/app/src/SectionB.tsx': { dynamicImporters: ['/app/src/Landing.tsx'] },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual([
      '/app/src/SectionA.tsx',
      '/app/src/SectionB.tsx',
    ]);
  });

  it('keeps two pages separate so neither ships the other content', () => {
    const blogJson = '/app/.intlayer/dynamic_dictionary/json/blog/en.json';
    const blogLoader = '/app/.intlayer/dynamic_dictionary/blog.mjs';
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/routes/home.tsx'] },
      '/app/src/routes/home.tsx': { dynamicImporters: ['/app/src/router.tsx'] },
      [blogJson]: { dynamicImporters: [blogLoader] },
      [blogLoader]: { importers: ['/app/src/routes/blog.tsx'] },
      '/app/src/routes/blog.tsx': { dynamicImporters: ['/app/src/router.tsx'] },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual([
      '/app/src/routes/home.tsx',
    ]);
    expect(resolveBoundaries(blogJson, context)).toEqual([
      '/app/src/routes/blog.tsx',
    ]);
  });

  it('stops at an entry module that is never dynamically imported', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/main.tsx'] },
      '/app/src/main.tsx': { isEntry: true },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual(['/app/src/main.tsx']);
  });

  it('climbs past a lazy module that the entry also imports statically', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/Sidebar.tsx'] },
      '/app/src/Sidebar.tsx': {
        dynamicImporters: ['/app/src/routes/chat.tsx'],
        importers: ['/app/src/AppShell.tsx'],
      },
      '/app/src/AppShell.tsx': { importers: ['/app/src/main.tsx'] },
      '/app/src/main.tsx': { isEntry: true },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual(['/app/src/main.tsx']);
  });

  it('joins the startup chunk when the entry lazily imports the app root', () => {
    // `bootstrap.ts` (entry) does `import('./main')`; main's static closure
    // includes a module that a route also `import()`s.
    const bootstrap = '/app/src/bootstrap.ts';
    const main = '/app/src/main.tsx';
    const settingsJson =
      '/app/.intlayer/dynamic_dictionary/json/settings/en.json';
    const settingsLoader = '/app/.intlayer/dynamic_dictionary/settings.mjs';
    const context = createContext({
      [bootstrap]: { isEntry: true },
      [main]: { dynamicImporters: [bootstrap] },
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/Sidebar.tsx'] },
      '/app/src/Sidebar.tsx': {
        dynamicImporters: ['/app/src/routes/chat.tsx'],
        importers: [main],
      },
      [settingsJson]: { dynamicImporters: [settingsLoader] },
      [settingsLoader]: { importers: [main] },
    });

    const sidebarScope = resolveDictionaryGroupScope(
      resolveBoundaries(JSON_ID, context),
      context
    );
    const mainScope = resolveDictionaryGroupScope(
      resolveBoundaries(settingsJson, context),
      context
    );

    expect(sidebarScope).toEqual({
      kind: 'boundary',
      scope: toBoundaryName(main),
    });
    expect(sidebarScope).toEqual(mainScope);
  });

  it('puts a module a lazy route imports statically in that route group', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/Panel.tsx'] },
      '/app/src/Panel.tsx': {
        dynamicImporters: ['/app/src/main.tsx'],
        importers: ['/app/src/routes/settings.tsx'],
      },
      '/app/src/routes/settings.tsx': {
        dynamicImporters: ['/app/src/main.tsx'],
      },
      '/app/src/main.tsx': { isEntry: true },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual([
      '/app/src/routes/settings.tsx',
    ]);
  });

  it('keeps a set group for a module two lazy routes import statically', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/Panel.tsx'] },
      '/app/src/Panel.tsx': {
        importers: ['/app/src/routes/settings.tsx', '/app/src/routes/chat.tsx'],
      },
      '/app/src/routes/settings.tsx': {
        dynamicImporters: ['/app/src/main.tsx'],
      },
      '/app/src/routes/chat.tsx': { dynamicImporters: ['/app/src/main.tsx'] },
      '/app/src/main.tsx': { isEntry: true },
    });

    expect(
      resolveDictionaryGroupScope(resolveBoundaries(JSON_ID, context), context)
        ?.kind
    ).toBe('shared');
  });

  it('terminates on a cycle between components', () => {
    const context = createContext({
      [JSON_ID]: { dynamicImporters: [LOADER_ID] },
      [LOADER_ID]: { importers: ['/app/src/A.tsx'] },
      '/app/src/A.tsx': { importers: ['/app/src/B.tsx'] },
      '/app/src/B.tsx': { importers: ['/app/src/A.tsx'] },
    });

    expect(resolveBoundaries(JSON_ID, context)).toEqual([]);
  });

  it('returns nothing when the module is absent from the graph', () => {
    expect(resolveBoundaries(JSON_ID, createContext({}))).toEqual([]);
  });
});

describe('resolveDictionaryGroupScope', () => {
  const MAIN = '/app/src/main.tsx';
  const SETTINGS = '/app/src/routes/settings.tsx';
  const CHAT = '/app/src/routes/chat.tsx';
  const ABOUT = '/app/src/routes/about.tsx';

  /** One entry, three routes each loaded through `import()` from the entry. */
  const context = createContext({
    [MAIN]: { isEntry: true },
    [SETTINGS]: { dynamicImporters: [MAIN] },
    [CHAT]: { dynamicImporters: [MAIN] },
    [ABOUT]: { dynamicImporters: [MAIN] },
  });

  it('keeps a single-boundary dictionary in its boundary group', () => {
    expect(resolveDictionaryGroupScope([SETTINGS], context)).toEqual({
      kind: 'boundary',
      scope: toBoundaryName(SETTINGS),
    });
  });

  it('gives two lazy routes sharing a dictionary their own set group', () => {
    const groupScope = resolveDictionaryGroupScope([CHAT, SETTINGS], context);

    expect(groupScope?.kind).toBe('shared');
    expect(groupScope?.scope).toMatch(/^shared-[a-z0-9]+$/);
  });

  it('places a dictionary shared by the entry and a lazy route in the entry group', () => {
    expect(resolveDictionaryGroupScope([MAIN, SETTINGS], context)).toEqual({
      kind: 'entry',
      scope: toBoundaryName(MAIN),
    });
  });

  it('merges the entry group with the entry-only boundary group', () => {
    expect(resolveDictionaryGroupScope([MAIN, CHAT], context)?.scope).toBe(
      resolveDictionaryGroupScope([MAIN], context)?.scope
    );
  });

  it('gives each distinct pair of boundaries a distinct group', () => {
    const scopes = [
      [CHAT, SETTINGS],
      [ABOUT, SETTINGS],
      [ABOUT, CHAT],
    ].map((boundaries) => resolveDictionaryGroupScope(boundaries, context));

    expect(scopes.every((groupScope) => groupScope?.kind === 'shared')).toBe(
      true
    );
    expect(new Set(scopes.map((groupScope) => groupScope?.scope)).size).toBe(3);
  });

  it('is stable for the same boundary set', () => {
    expect(resolveDictionaryGroupScope([CHAT, SETTINGS], context)).toEqual(
      resolveDictionaryGroupScope([CHAT, SETTINGS], context)
    );
  });

  it('matches a Windows boundary set to its POSIX equivalent', () => {
    const windowsContext = createContext({
      'C:\\app\\src\\routes\\chat.tsx': { dynamicImporters: [MAIN] },
      'C:\\app\\src\\routes\\settings.tsx': { dynamicImporters: [MAIN] },
      'C:/app/src/routes/chat.tsx': { dynamicImporters: [MAIN] },
      'C:/app/src/routes/settings.tsx': { dynamicImporters: [MAIN] },
    });

    expect(
      resolveDictionaryGroupScope(
        [
          'C:\\app\\src\\routes\\chat.tsx',
          'C:\\app\\src\\routes\\settings.tsx',
        ],
        windowsContext
      )?.scope
    ).toBe(
      resolveDictionaryGroupScope(
        ['C:/app/src/routes/chat.tsx', 'C:/app/src/routes/settings.tsx'],
        windowsContext
      )?.scope
    );
  });

  it('keys a dictionary shared by two entries on the entries alone', () => {
    const secondEntry = '/app/src/admin.tsx';
    const multiEntryContext = createContext({
      [MAIN]: { isEntry: true },
      [secondEntry]: { isEntry: true },
      [SETTINGS]: { dynamicImporters: [MAIN] },
    });

    const groupScope = resolveDictionaryGroupScope(
      [secondEntry, MAIN, SETTINGS],
      multiEntryContext
    );

    expect(groupScope?.kind).toBe('shared');
    expect(groupScope).toEqual(
      resolveDictionaryGroupScope([secondEntry, MAIN], multiEntryContext)
    );
  });

  it('returns null when no boundary reaches the dictionary', () => {
    expect(resolveDictionaryGroupScope([], context)).toBeNull();
  });
});

describe('boundary dominance', () => {
  // `bootstrap.ts` (entry) lazily imports `main.tsx`; the router in main's
  // static closure lazily imports each route.
  const BOOTSTRAP = '/app/src/bootstrap.ts';
  const MAIN = '/app/src/main.tsx';
  const ROUTER = '/app/src/router.tsx';
  const CHAT = '/app/src/routes/chat.tsx';
  const SETTINGS = '/app/src/routes/settings.tsx';
  const SETTINGS_PANEL = '/app/src/routes/settings/panel.tsx';
  const DEEP_LINK = '/app/src/deepLink.ts';

  const context = createContext({
    [BOOTSTRAP]: { isEntry: true },
    [MAIN]: { dynamicImporters: [BOOTSTRAP] },
    [ROUTER]: { importers: [MAIN] },
    [CHAT]: { dynamicImporters: [ROUTER] },
    [SETTINGS]: { dynamicImporters: [ROUTER] },
    // Lazily imported both from the settings route and from the entry.
    [SETTINGS_PANEL]: { dynamicImporters: [SETTINGS, DEEP_LINK] },
    [DEEP_LINK]: { importers: [BOOTSTRAP] },
  });

  it('lists every boundary always loaded before a lazy route', () => {
    expect([...resolveBoundaryDominators(CHAT, context)].sort()).toEqual([
      BOOTSTRAP,
      MAIN,
    ]);
  });

  it('keeps only the dominators common to every loading path', () => {
    expect([...resolveBoundaryDominators(SETTINGS_PANEL, context)]).toEqual([
      BOOTSTRAP,
    ]);
  });

  it('folds routes into the lazily imported app root that also reads the dictionary', () => {
    expect(
      resolveDictionaryGroupScope([CHAT, MAIN, SETTINGS], context)
    ).toEqual({ kind: 'boundary', scope: toBoundaryName(MAIN) });
  });

  it('keeps a set group when no member always loads before the others', () => {
    expect(resolveDictionaryGroupScope([CHAT, SETTINGS], context)?.kind).toBe(
      'shared'
    );
  });

  it('keeps a boundary reachable without the other member of its set', () => {
    // The panel can load from the deep link without the settings route.
    expect(
      resolveDictionaryGroupScope([SETTINGS, SETTINGS_PANEL], context)?.kind
    ).toBe('shared');
  });

  it('keeps the dominators of a route chunk that import()s itself', () => {
    // TanStack Router's `?tsr-split=component` chunk lazily imports itself.
    const SPLIT_ROUTE = '/app/src/routes/index.tsx?tsr-split=component';
    const NESTED_PANEL = '/app/src/routes/index/panel.tsx';
    const selfImportContext = createContext({
      [BOOTSTRAP]: { isEntry: true },
      [MAIN]: { dynamicImporters: [BOOTSTRAP] },
      [ROUTER]: { importers: [MAIN] },
      [SPLIT_ROUTE]: { dynamicImporters: [ROUTER, SPLIT_ROUTE] },
      [NESTED_PANEL]: { dynamicImporters: [SPLIT_ROUTE] },
    });
    const dominatorCache = new Map();

    expect(
      [
        ...resolveBoundaryDominators(
          NESTED_PANEL,
          selfImportContext,
          dominatorCache
        ),
      ].sort()
    ).toEqual([BOOTSTRAP, MAIN, SPLIT_ROUTE].sort());
    expect(
      [
        ...resolveBoundaryDominators(
          SPLIT_ROUTE,
          selfImportContext,
          dominatorCache
        ),
      ].sort()
    ).toEqual([BOOTSTRAP, MAIN]);
    expect(
      resolveDictionaryGroupScope(
        [MAIN, SPLIT_ROUTE],
        selfImportContext,
        dominatorCache
      )
    ).toEqual({ kind: 'boundary', scope: toBoundaryName(MAIN) });
  });

  it('only ever groups a dictionary with a boundary that reaches it', () => {
    // Zero leakage: a page downloads a dictionary only with code that reads it.
    let seed = 7;
    const random = () =>
      (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;
    const boundaryIds = Array.from(
      { length: 60 },
      (_, index) => `/app/src/b${index}.tsx`
    );
    const graph: Record<string, Partial<ModuleGraphNode>> = {
      [boundaryIds[0]!]: { isEntry: true },
    };

    for (const [index, boundaryId] of boundaryIds.entries()) {
      if (index === 0) continue;
      const parentIds = new Set([boundaryIds[Math.floor(random() * index)]!]);
      // Back edges and self-imports make cycles.
      if (random() < 0.2)
        parentIds.add(boundaryIds[Math.floor(random() * 60)]!);
      if (random() < 0.1) parentIds.add(boundaryId);
      graph[boundaryId] = { dynamicImporters: [...parentIds] };
    }

    const randomContext = createContext(graph);
    const dominatorCache = new Map();

    for (let attempt = 0; attempt < 500; attempt++) {
      const reachingBoundaries = [
        ...new Set(
          Array.from(
            { length: 1 + Math.floor(random() * 5) },
            () => boundaryIds[Math.floor(random() * 60)]!
          )
        ),
      ].sort();
      const groupScope = resolveDictionaryGroupScope(
        reachingBoundaries,
        randomContext,
        dominatorCache
      );

      expect(groupScope).not.toBeNull();
      if (groupScope && groupScope.kind !== 'shared') {
        expect(reachingBoundaries.map(toBoundaryName)).toContain(
          groupScope.scope
        );
      }
    }
  });

  it('terminates on an import() cycle between boundaries', () => {
    const cyclicContext = createContext({
      '/app/src/a.tsx': { dynamicImporters: ['/app/src/b.tsx'] },
      '/app/src/b.tsx': { dynamicImporters: ['/app/src/a.tsx'] },
    });

    expect(
      resolveDictionaryGroupScope(
        ['/app/src/a.tsx', '/app/src/b.tsx'],
        cyclicContext
      )
    ).not.toBeNull();
  });
});

describe('intlayerChunk', () => {
  const createConfig = (chunkGrouping: boolean): IntlayerConfig =>
    ({
      build: { chunkGrouping },
      dictionary: { importMode: 'dynamic' },
      system: { dynamicDictionariesDir: '/app/.intlayer/dynamic_dictionary' },
      log: { mode: 'disabled' },
    }) as unknown as IntlayerConfig;

  const apply = (chunkGrouping: boolean): boolean => {
    const plugin = intlayerChunk(createConfig(chunkGrouping));
    const applyOption = plugin.apply as (
      config: unknown,
      env: { command: string }
    ) => boolean;

    return applyOption({}, { command: 'build' });
  };

  it('is opt-out through `build.chunkGrouping`', () => {
    expect(apply(true)).toBe(true);
    expect(apply(false)).toBe(false);
  });

  it('stays out of the dev server, where modules are served unbundled', () => {
    const plugin = intlayerChunk(createConfig(true));
    const applyOption = plugin.apply as (
      config: unknown,
      env: { command: string }
    ) => boolean;

    expect(applyOption({}, { command: 'serve' })).toBe(false);
  });

  it('labels its function-named group for the Rolldown timing report', () => {
    const plugin = intlayerChunk(createConfig(true));
    const configHook = plugin.config as () => {
      environments: {
        client: {
          build: {
            rolldownOptions: {
              output: {
                codeSplitting: {
                  groups: { debugName?: string; name: unknown }[];
                };
              };
            };
          };
        };
      };
    };

    const [group] =
      configHook().environments.client.build.rolldownOptions.output
        .codeSplitting.groups;

    expect(typeof group?.name).toBe('function');
    expect(group?.debugName).toBe('intlayer-dictionaries');
  });
});
