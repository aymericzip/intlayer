import { afterEach, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { detectFileRouter, FILE_ROUTERS, type FileRouter } from './fileRouters';
import {
  type FoundLocaleSegment,
  findLocaleRouteSegments,
  type LocaleRoutesScan,
} from './findLocaleRouteSegments';
import {
  formatLocaleRouteIssue,
  getLocaleRouteIssues,
} from './getLocaleRouteIssues';

const projectDirs: string[] = [];

/** Temporary project holding `files` (path → content). */
const createProject = (files: Record<string, string>): string => {
  const projectDir = mkdtempSync(join(tmpdir(), 'intlayer-locale-routes-'));

  projectDirs.push(projectDir);

  for (const [filePath, content] of Object.entries(files)) {
    mkdirSync(dirname(join(projectDir, filePath)), { recursive: true });
    writeFileSync(join(projectDir, filePath), content);
  }

  return projectDir;
};

afterEach(() => {
  for (const projectDir of projectDirs.splice(0)) {
    rmSync(projectDir, { recursive: true, force: true });
  }
});

const getRouter = (name: string): FileRouter => {
  const router = FILE_ROUTERS.find((fileRouter) => fileRouter.name === name);

  if (!router) throw new Error(`Unknown router ${name}`);

  return router;
};

const tanstackRouter = getRouter('TanStack Router');
const nextRouter = getRouter('Next.js');
const expoRouter = getRouter('Expo Router');

const getScan = (
  router: FileRouter,
  segments: Partial<FoundLocaleSegment>[]
): LocaleRoutesScan => ({
  source: router.sources[0]!,
  segments: segments.map((segment) => ({
    segment: '{-$locale}',
    param: 'locale',
    isOptional: true,
    filePath: 'src/routes/{-$locale}',
    ...segment,
  })),
});

// oxlint-disable-next-line no-control-regex -- strips ANSI colors
const stripColors = (text: string): string => text.replace(/\x1b\[\d+m/g, '');

describe('detectFileRouter', () => {
  it('detects the router from the declared dependencies', () => {
    const tanstackProject = createProject({
      'package.json': JSON.stringify({
        dependencies: { '@tanstack/react-start': '1.0.0' },
      }),
    });
    const svelteKitProject = createProject({
      'package.json': JSON.stringify({
        devDependencies: { '@sveltejs/kit': '2.0.0' },
      }),
    });
    const plainProject = createProject({
      'package.json': JSON.stringify({ dependencies: { react: '19.0.0' } }),
    });

    expect(detectFileRouter(tanstackProject)?.name).toBe('TanStack Router');
    expect(detectFileRouter(svelteKitProject)?.name).toBe('SvelteKit');
    expect(detectFileRouter(plainProject)).toBeUndefined();
  });
});

describe('findLocaleRouteSegments', () => {
  it('finds TanStack Router segments under pathless layouts and flat names', () => {
    const projectDir = createProject({
      'src/routeTree.gen.ts': '',
      'src/routes/__root.tsx': '',
      'src/routes/-components/$locale.tsx': '',
      'src/routes/{-$locale}/about.tsx': '',
      'src/routes/_app/$lang.settings.tsx': '',
    });

    expect(findLocaleRouteSegments(projectDir, tanstackRouter)).toEqual({
      source: tanstackRouter.sources[0]!,
      segments: [
        {
          segment: '$lang',
          param: 'lang',
          isOptional: false,
          filePath: 'src/routes/_app/$lang.settings.tsx',
        },
        {
          segment: '{-$locale}',
          param: 'locale',
          isOptional: true,
          filePath: 'src/routes/{-$locale}',
        },
      ],
    });
  });

  it('skips TanStack Router routes declared in code', () => {
    const projectDir = createProject({ 'src/routes/about.tsx': '' });

    expect(findLocaleRouteSegments(projectDir, tanstackRouter)).toBeUndefined();
  });

  it('reads the route paths of a React Router config and its flat routes', () => {
    const projectDir = createProject({
      'app/routes.ts':
        'export default [route("/:locale?/about", "routes/about.tsx")];',
      'app/routes/($lang)._index.tsx': '',
    });

    expect(
      findLocaleRouteSegments(projectDir, getRouter('React Router'))?.segments
    ).toEqual([
      {
        segment: ':locale?',
        param: 'locale',
        isOptional: true,
        filePath: 'app/routes.ts',
      },
      {
        segment: '($lang)',
        param: 'lang',
        isOptional: true,
        filePath: 'app/routes/($lang)._index.tsx',
      },
    ]);
  });

  it('finds Next.js segments under route groups, not other parameters', () => {
    const projectDir = createProject({
      'src/app/(marketing)/[locale]/page.tsx': '',
      'src/app/[slug]/page.tsx': '',
      'src/app/layout.tsx': '',
    });

    expect(findLocaleRouteSegments(projectDir, nextRouter)?.segments).toEqual([
      {
        segment: '[locale]',
        param: 'locale',
        isOptional: false,
        filePath: 'src/app/(marketing)/[locale]',
      },
    ]);
  });

  it('finds Next.js Pages Router segments, skipping special files', () => {
    const projectDir = createProject({
      'src/pages/_app.tsx': '',
      'src/pages/api/hello.ts': '',
      'src/pages/[locale].tsx': '',
      'src/pages/[locale]/about.tsx': '',
    });

    expect(findLocaleRouteSegments(projectDir, nextRouter)).toEqual({
      source: nextRouter.sources[2]!,
      segments: [
        {
          segment: '[locale]',
          param: 'locale',
          isOptional: false,
          filePath: 'src/pages/[locale]',
        },
        {
          segment: '[locale]',
          param: 'locale',
          isOptional: false,
          filePath: 'src/pages/[locale].tsx',
        },
      ],
    });
  });
});

describe('getLocaleRouteIssues', () => {
  it('reports routes without locale segment when the URL holds it', () => {
    expect(
      getLocaleRouteIssues({
        router: tanstackRouter,
        scan: getScan(tanstackRouter, []),
        routing: { mode: 'prefix-no-default' },
      })
    ).toEqual([
      {
        type: 'missing-segment',
        source: tanstackRouter.sources[0]!,
        suggestedSegment: '{-$locale}',
      },
    ]);
    expect(
      getLocaleRouteIssues({
        router: tanstackRouter,
        scan: getScan(tanstackRouter, []),
        routing: { mode: 'prefix-all' },
      })[0]
    ).toMatchObject({ suggestedSegment: '$locale' });
    expect(
      getLocaleRouteIssues({
        router: tanstackRouter,
        scan: getScan(tanstackRouter, []),
        routing: {
          mode: 'prefix-no-default',
          domains: { fr: 'example.fr' },
        },
      })
    ).toEqual([]);
  });

  it('reports a required segment where the default locale has none', () => {
    expect(
      getLocaleRouteIssues({
        router: tanstackRouter,
        scan: getScan(tanstackRouter, [
          { segment: '$lang', param: 'lang', isOptional: false },
        ]),
        routing: { mode: 'prefix-no-default' },
        navigationPrefixes: ['{-$locale}'],
      })
    ).toEqual([
      expect.objectContaining({
        type: 'required-segment',
        suggestedSegment: '{-$lang}',
      }),
    ]);
  });

  it('accepts a required segment the proxy fills for the default locale', () => {
    expect(
      getLocaleRouteIssues({
        router: nextRouter,
        scan: getScan(nextRouter, [{ segment: '[locale]', isOptional: false }]),
        routing: { mode: 'prefix-no-default' },
      })
    ).toEqual([]);
  });

  it('reports routers without optional segment in prefix-no-default', () => {
    expect(
      getLocaleRouteIssues({
        router: expoRouter,
        scan: getScan(expoRouter, [{ segment: '[locale]', isOptional: false }]),
        routing: { mode: 'prefix-no-default' },
      })
    ).toEqual([{ type: 'no-optional-segment' }]);
  });

  it('reports a required segment when the locale is out of the URL path', () => {
    const scan = getScan(nextRouter, [
      { segment: '[locale]', isOptional: false },
    ]);

    expect(
      getLocaleRouteIssues({
        router: nextRouter,
        scan,
        routing: { mode: 'no-prefix' },
      })
    ).toEqual([{ type: 'unexpected-segment', found: scan.segments[0]! }]);
    expect(
      getLocaleRouteIssues({
        router: tanstackRouter,
        scan: getScan(tanstackRouter, [{}]),
        routing: { mode: 'search-params' },
      })
    ).toEqual([]);
  });

  it('reports a navigation prefix other than the routes segment', () => {
    const scan = getScan(tanstackRouter, [
      { segment: '$locale', isOptional: false },
    ]);

    expect(
      getLocaleRouteIssues({
        router: tanstackRouter,
        scan,
        routing: { mode: 'prefix-all' },
        navigationPrefixes: ['{-$locale}', '$locale'],
      })
    ).toEqual([
      {
        type: 'navigation-prefix',
        prefix: '{-$locale}',
        found: scan.segments[0]!,
      },
    ]);
  });
});

describe('formatLocaleRouteIssue', () => {
  it('gives the fix', () => {
    const [issue] = getLocaleRouteIssues({
      router: tanstackRouter,
      scan: getScan(tanstackRouter, []),
      routing: { mode: 'prefix-no-default' },
    });

    expect(
      stripColors(
        formatLocaleRouteIssue(issue!, {
          router: tanstackRouter,
          mode: 'prefix-no-default',
        })
      )
    ).toBe(
      'No route holds the locale, but routing mode "prefix-no-default" puts it in the URL: localized URLs will not match. Move your routes under src/routes/{-$locale}, or set routing.mode to "no-prefix".'
    );
  });
});
