import { describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { LIVE_STARTUP_GLOBAL } from '@intlayer/core/live';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  type HtmlTagDescriptor,
  type IndexHtmlTransformContext,
  type Plugin,
  parseSync,
} from 'vite';
import type {
  PreloadedRead,
  QualifiedEntrySpecifiers,
} from './dictionaryChunks';
import {
  buildStartupPreloadScript,
  collectStartupDictionaryChunks,
  collectStartupReadChunks,
  findEagerDynamicImports,
  intlayerHtmlPreload,
  type LocaleResolverOptions,
  resolveAssetBase,
  type StartupBundle,
  type StartupChunk,
} from './intlayerHtmlPreloadPlugin';

/** Parses a JavaScript module into its ESTree `Program`. */
const parseProgram = (code: string) => parseSync('module.js', code).program;

const DYNAMIC_DIR = '/app/.intlayer/dynamic_dictionary';

const chunk = (
  fileName: string,
  moduleIds: string[],
  imports: string[] = []
): StartupChunk => ({ type: 'chunk', fileName, moduleIds, imports });

/**
 * Entry imports `shared.js`; both evaluate `header`'s entry point. `settings`
 * is only reached through a lazy chunk, `gallery` is a qualified key.
 */
const createBundle = (): StartupBundle => {
  const chunks = [
    chunk('assets/index.js', ['/app/src/main.tsx'], ['assets/shared.js']),
    chunk(
      'assets/shared.js',
      [`${DYNAMIC_DIR}/header.mjs`, `${DYNAMIC_DIR}/gallery.mjs`],
      ['assets/runtime.js']
    ),
    chunk('assets/runtime.js', ['\0rolldown/runtime.js']),
    chunk('assets/settings.js', [`${DYNAMIC_DIR}/settings.mjs`]),
    chunk(
      'assets/intlayer-main-en.js',
      [`${DYNAMIC_DIR}/json/header/en.json`],
      ['assets/runtime.js']
    ),
    chunk(
      'assets/intlayer-main-fr.js',
      [`${DYNAMIC_DIR}/json/header/fr.json?import`],
      ['assets/runtime.js', 'assets/fr-only.js']
    ),
    chunk('assets/fr-only.js', ['/app/src/frOnly.ts']),
    chunk('assets/intlayer-settings-en.js', [
      `${DYNAMIC_DIR}/json/settings/en.json`,
    ]),
    chunk('assets/gallery-a-en.js', [`${DYNAMIC_DIR}/json/gallery/a/en.json`]),
  ];
  return Object.fromEntries(chunks.map((output) => [output.fileName, output]));
};

describe('collectStartupDictionaryChunks', () => {
  it('lists the chunks of keys evaluated in the static closure, per locale', () => {
    const bundle = createBundle();

    const result = collectStartupDictionaryChunks(
      bundle['assets/index.js'] as StartupChunk,
      bundle,
      DYNAMIC_DIR,
      new Set(['header', 'settings', 'gallery'])
    );

    expect(result).toEqual({
      en: ['assets/intlayer-main-en.js'],
      fr: ['assets/fr-only.js', 'assets/intlayer-main-fr.js'],
    });
  });

  it('skips keys whose entry point did not get the preamble', () => {
    const bundle = createBundle();

    const result = collectStartupDictionaryChunks(
      bundle['assets/index.js'] as StartupChunk,
      bundle,
      DYNAMIC_DIR,
      new Set()
    );

    expect(result).toEqual({});
  });

  it('accepts a backslash-separated dictionaries root', () => {
    const bundle = createBundle();

    const result = collectStartupDictionaryChunks(
      bundle['assets/index.js'] as StartupChunk,
      bundle,
      '\\app\\.intlayer\\dynamic_dictionary',
      new Set(['header'])
    );

    expect(result.en).toEqual(['assets/intlayer-main-en.js']);
  });

  // `intlayerChunk` points the entry point's import at the grouped chunk, so
  // the facade is never requested.
  it('leaves out the facade chunk of a grouped dictionary', () => {
    const bundle = createBundle();
    bundle['assets/en.js'] = {
      type: 'chunk',
      fileName: 'assets/en.js',
      moduleIds: [],
      imports: ['assets/intlayer-main-en.js'],
      facadeModuleId: `${DYNAMIC_DIR}/json/header/en.json`,
    };

    const result = collectStartupDictionaryChunks(
      bundle['assets/index.js'] as StartupChunk,
      bundle,
      DYNAMIC_DIR,
      new Set(['header'])
    );

    expect(result.en).toEqual(['assets/intlayer-main-en.js']);
  });
});

/** Executes the generated script against a minimal fake browser. */
const runScript = (
  script: string,
  browser: {
    pathname?: string;
    search?: string;
    hostname?: string;
    cookie?: string;
    localStorage?: Record<string, string>;
    /** Changed dictionaries, as the script of `intlayerLiveStartup` tells. */
    changed?: Record<string, string>;
  }
): string[] => {
  const appended: string[] = [];
  const storage = (values: Record<string, string> = {}) => ({
    getItem: (name: string) => values[name] ?? null,
  });

  runInNewContext(script, {
    window: { [LIVE_STARTUP_GLOBAL]: { changed: browser.changed } },
    location: {
      pathname: browser.pathname ?? '/',
      search: browser.search ?? '',
      hostname: browser.hostname ?? 'localhost',
    },
    URLSearchParams,
    localStorage: storage(browser.localStorage),
    sessionStorage: storage(),
    document: {
      cookie: browser.cookie ?? '',
      createElement: () => ({}),
      head: {
        appendChild: (link: { rel: string; href: string }) => {
          expect(link.rel).toBe('modulepreload');
          appended.push(link.href);
        },
      },
    },
  });

  return appended;
};

const routing = (
  mode: LocaleResolverOptions['mode'],
  overrides: Partial<LocaleResolverOptions> = {}
): LocaleResolverOptions => ({
  locales: ['en', 'fr', 'de'],
  defaultLocale: 'en',
  mode,
  storage: {
    cookies: [{ name: 'INTLAYER_LOCALE', attributes: {} }],
    localStorage: [{ name: 'INTLAYER_LOCALE' }],
  },
  ...overrides,
});

const CHUNKS = { en: ['assets/en.js'], fr: ['assets/fr.js'], de: [] };

describe('findEagerDynamicImports', () => {
  const find = (code: string): string[] =>
    findEagerDynamicImports(parseProgram(code));

  it('keeps top-level imports evaluated with the module', () => {
    expect(
      find(`
        export const boot = import('./main').then((m) => m.startup).catch(() => {});
        import('./a');
        await import('./b');
        const both = Promise.all([import('./c'), import('./d')]);
        export default import('./e');
      `)
    ).toEqual(['./main', './a', './b', './c', './d', './e']);
  });

  it('skips imports that may never run', () => {
    expect(
      find(`
        const Page = lazy(() => import('./page'));
        function load() { return import('./fn'); }
        if (flag) import('./branch');
        const maybe = flag && import('./and');
        const either = flag ? import('./yes') : import('./no');
        const routes = { settings: () => import('./route'), m() { return import('./method'); } };
        class Widget { static load = () => import('./class'); }
        const computed = import(path);
      `)
    ).toEqual([]);
  });
});

describe('collectStartupDictionaryChunks with eager dynamic imports', () => {
  /** `bootstrap` eagerly imports `main`; `main` lazily imports `route`. */
  const createBootstrapBundle = (): StartupBundle => {
    const chunks = [
      chunk('assets/index.js', ['/app/src/bootstrap.ts']),
      chunk('assets/main.js', ['/app/src/main.tsx', `${DYNAMIC_DIR}/app.mjs`]),
      chunk('assets/route.js', [
        '/app/src/route.tsx',
        `${DYNAMIC_DIR}/route.mjs`,
      ]),
      chunk('assets/app-en.js', [`${DYNAMIC_DIR}/json/app/en.json`]),
      chunk('assets/route-en.js', [`${DYNAMIC_DIR}/json/route/en.json`]),
    ];
    return Object.fromEntries(
      chunks.map((output) => [output.fileName, output])
    );
  };

  it('follows unconditional imports, not lazy ones', () => {
    const bundle = createBootstrapBundle();

    const result = collectStartupDictionaryChunks(
      bundle['assets/index.js'] as StartupChunk,
      bundle,
      DYNAMIC_DIR,
      new Set(['app', 'route']),
      new Map([['/app/src/bootstrap.ts', new Set(['/app/src/main.tsx'])]])
    );

    expect(result).toEqual({ en: ['assets/app-en.js'] });
  });

  it('stays on the static closure without eager imports', () => {
    const bundle = createBootstrapBundle();

    const result = collectStartupDictionaryChunks(
      bundle['assets/index.js'] as StartupChunk,
      bundle,
      DYNAMIC_DIR,
      new Set(['app', 'route'])
    );

    expect(result).toEqual({});
  });
});

describe('buildStartupPreloadScript', () => {
  it('returns null when no locale has chunks', () => {
    expect(
      buildStartupPreloadScript(routing('no-prefix'), { en: [] }, '/')
    ).toBeNull();
  });

  it('skips the chunks whose dictionaries all changed since the build', () => {
    const script = buildStartupPreloadScript(
      routing('no-prefix'),
      { en: ['a.js', 'b.js', 'c.js'] },
      '/',
      { 'a.js': ['home'], 'b.js': ['home', 'nav'] }
    ) as string;

    expect(runScript(script, { changed: { home: 'next' } })).toEqual([
      '/b.js',
      '/c.js',
    ]);
    // Not known when the page starts
    expect(runScript(script, {})).toEqual(['/a.js', '/b.js', '/c.js']);
  });

  it('no-prefix: cookie, then localStorage, then default', () => {
    const script = buildStartupPreloadScript(
      routing('no-prefix'),
      CHUNKS,
      '/'
    ) as string;

    expect(runScript(script, { cookie: 'a=1; INTLAYER_LOCALE=fr' })).toEqual([
      '/assets/fr.js',
    ]);
    expect(
      runScript(script, { localStorage: { INTLAYER_LOCALE: 'fr' } })
    ).toEqual(['/assets/fr.js']);
    expect(runScript(script, { cookie: 'INTLAYER_LOCALE=xx' })).toEqual([
      '/assets/en.js',
    ]);
    // The URL never carries the locale in this mode.
    expect(runScript(script, { pathname: '/fr/settings' })).toEqual([
      '/assets/en.js',
    ]);
  });

  it('prefix-no-default: an unprefixed URL is the default locale', () => {
    const script = buildStartupPreloadScript(
      routing('prefix-no-default'),
      CHUNKS,
      '/base/'
    ) as string;

    expect(runScript(script, { pathname: '/fr/a' })).toEqual([
      '/base/assets/fr.js',
    ]);
    expect(
      runScript(script, { pathname: '/a', cookie: 'INTLAYER_LOCALE=fr' })
    ).toEqual(['/base/assets/en.js']);
  });

  it('reads the locale after the base path', () => {
    const script = buildStartupPreloadScript(
      routing('prefix-no-default', { basePath: '/my/app' }),
      CHUNKS,
      '/'
    ) as string;

    expect(runScript(script, { pathname: '/my/app/fr/a' })).toEqual([
      '/assets/fr.js',
    ]);
    expect(runScript(script, { pathname: '/my/app' })).toEqual([
      '/assets/en.js',
    ]);
    expect(runScript(script, { pathname: '/fr/a' })).toEqual(['/assets/fr.js']);
  });

  it('prefix-all: falls back to storage when the URL has no locale', () => {
    const script = buildStartupPreloadScript(
      routing('prefix-all'),
      CHUNKS,
      '/'
    ) as string;

    expect(
      runScript(script, { pathname: '/', cookie: 'INTLAYER_LOCALE=fr' })
    ).toEqual(['/assets/fr.js']);
  });

  it('search-params: reads the parameter only when present', () => {
    const script = buildStartupPreloadScript(
      routing('search-params'),
      CHUNKS,
      '/'
    ) as string;

    expect(runScript(script, { search: '?locale=fr' })).toEqual([
      '/assets/fr.js',
    ]);
    expect(
      runScript(script, { search: '?locale=xx', cookie: 'INTLAYER_LOCALE=fr' })
    ).toEqual(['/assets/en.js']);
    expect(runScript(script, { cookie: 'INTLAYER_LOCALE=fr' })).toEqual([
      '/assets/fr.js',
    ]);
  });

  it('an exclusive domain wins over everything else', () => {
    const script = buildStartupPreloadScript(
      routing('prefix-no-default', {
        domains: { fr: 'https://exemple.fr', en: 'site.com', de: 'site.com' },
      }),
      CHUNKS,
      '/'
    ) as string;

    expect(runScript(script, { hostname: 'exemple.fr' })).toEqual([
      '/assets/fr.js',
    ]);
    // A hostname shared by two locales identifies neither.
    expect(
      runScript(script, { hostname: 'site.com', pathname: '/fr' })
    ).toEqual(['/assets/fr.js']);
  });

  it('omits storage readers the configuration does not use', () => {
    const script = buildStartupPreloadScript(
      routing('no-prefix', { storage: {} }),
      CHUNKS,
      '/'
    ) as string;

    expect(script).not.toContain('cookie');
    expect(script).not.toContain('Storage');
  });
});

describe('resolveAssetBase', () => {
  it('keeps absolute bases and relativises relative ones', () => {
    expect(resolveAssetBase('/', '/index.html')).toBe('/');
    expect(resolveAssetBase('/app', '/index.html')).toBe('/app/');
    expect(resolveAssetBase('https://cdn.x/', '/index.html')).toBe(
      'https://cdn.x/'
    );
    expect(resolveAssetBase('./', '/index.html')).toBe('./');
    expect(resolveAssetBase('', '/nested/page.html')).toBe('../');
  });
});

describe('intlayerHtmlPreload', () => {
  const config = {
    build: { dictionariesPreload: true },
    system: {
      dynamicDictionariesDir: DYNAMIC_DIR,
      fetchDictionariesDir: '/app/.intlayer/fetch_dictionary',
    },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: { mode: 'no-prefix', storage: {} },
    log: { mode: 'disabled' },
  } as unknown as IntlayerConfig;

  const runHtmlHook = (
    plugin: Plugin,
    context: Partial<IndexHtmlTransformContext>
  ): HtmlTagDescriptor[] | undefined => {
    const hook = plugin.transformIndexHtml as {
      handler: (
        html: string,
        context: Partial<IndexHtmlTransformContext>
      ) => HtmlTagDescriptor[] | undefined;
    };
    return hook.handler('<html></html>', { path: '/index.html', ...context });
  };

  it('prepends the script to the head of a built page', () => {
    const plugin = intlayerHtmlPreload(config, new Set(['header']));
    const bundle = createBundle();

    const tags = runHtmlHook(plugin, {
      bundle: bundle as never,
      chunk: bundle['assets/index.js'] as never,
    });

    expect(tags).toHaveLength(1);
    expect(tags?.[0]?.injectTo).toBe('head-prepend');
    expect(tags?.[0]?.children).toContain('assets/intlayer-main-en.js');
  });

  it('does nothing without a bundle (dev server)', () => {
    const plugin = intlayerHtmlPreload(config, new Set(['header']));

    expect(runHtmlHook(plugin, {})).toBeUndefined();
  });

  it('only applies to builds with dictionariesPreload enabled', () => {
    const apply = intlayerHtmlPreload(config, new Set()).apply as (
      config: unknown,
      env: { command: string }
    ) => boolean;

    expect(apply({}, { command: 'build' })).toBe(true);
    expect(apply({}, { command: 'serve' })).toBe(false);
  });

  it('does not apply to a SvelteKit project, which has no index.html', () => {
    const projectDirectory = mkdtempSync(join(tmpdir(), 'intlayer-kit-'));
    writeFileSync(
      join(projectDirectory, 'package.json'),
      JSON.stringify({ devDependencies: { '@sveltejs/kit': '3.5.3' } })
    );
    const svelteKitConfig = {
      ...config,
      system: { ...config.system, baseDir: projectDirectory },
    } as IntlayerConfig;
    const apply = intlayerHtmlPreload(svelteKitConfig, new Set()).apply as (
      config: unknown,
      env: { command: string }
    ) => boolean;

    try {
      expect(apply({}, { command: 'build' })).toBe(false);
    } finally {
      rmSync(projectDirectory, { recursive: true, force: true });
    }
  });
});

describe('collectStartupReadChunks', () => {
  const createBundle = (paths: string[]): StartupBundle =>
    Object.fromEntries(
      paths.map((path) => {
        const fileName = `assets/${path.replaceAll('/', '-')}.js`;
        return [
          fileName,
          {
            type: 'chunk',
            fileName,
            imports: [],
            moduleIds: [`${DYNAMIC_DIR}/json/${path}.json`],
          },
        ];
      })
    );

  it('lists the entries each read targets, in the page locale', () => {
    const bundle = createBundle([
      'changelog/en',
      'changelog/v1/en',
      'changelog/v2/en',
      'hero/default/en',
      'hero/promo/en',
    ]);
    const entries: Record<string, QualifiedEntrySpecifiers> = {
      changelog: {
        __intlayerQualifierTypes: ['item'],
        __intlayerMetadata: { en: './json/changelog/en.json' },
        en: {
          v1: './json/changelog/v1/en.json',
          v2: './json/changelog/v2/en.json',
        },
      },
      hero: {
        __intlayerQualifierTypes: ['variant'],
        en: {
          default: './json/hero/default/en.json',
          promo: './json/hero/promo/en.json',
        },
      },
    };
    const collect = (reads: PreloadedRead[]) =>
      collectStartupReadChunks(
        reads,
        bundle,
        DYNAMIC_DIR,
        ['en'],
        (key) => entries[key]
      ).en;

    expect(collect([{ key: 'hero' }])).toEqual(['assets/hero-default-en.js']);
    expect(
      collect([{ key: 'changelog', localeOrSelector: { metadataOnly: true } }])
    ).toEqual(['assets/changelog-en.js']);
    expect(collect([{ key: 'changelog' }])).toEqual([
      'assets/changelog-v1-en.js',
      'assets/changelog-v2-en.js',
    ]);
  });
});
