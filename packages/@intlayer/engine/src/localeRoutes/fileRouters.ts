import { readFileSync } from 'node:fs';
import { getPackageJsonPath } from '@intlayer/config/utils';

/** Syntax of a route segment holding a parameter, named by its `param` group. */
export type RouteSegmentSyntax = {
  pattern: RegExp;
  /** Whether URLs without the segment match too. */
  isOptional: boolean;
};

/** How a router declares routes in its files. */
export type RouteConvention = {
  /** Syntaxes of the segments holding a parameter. */
  segments: readonly RouteSegmentSyntax[];
  /**
   * Locale segments to suggest. No `optional` when the router has no optional
   * segment (Expo Router).
   */
  suggestedSegments: { optional?: string; required: string };
  /** Names adding no URL segment: route groups `(marketing)`, pathless layouts `_auth`. */
  transparentName?: RegExp;
  /** Names that are not routes: TanStack Router `-components`, Next.js `_private`. */
  ignoredName?: RegExp;
  /** Names hold several segments separated by dots: `{-$locale}.about.tsx`. */
  isFlat?: boolean;
  /** Subdirectories nest their routes. */
  isNested?: boolean;
};

/** Where a router declares its routes. */
export type RouteSource = {
  /** Path from the project root. */
  path: string;
  /**
   * A directory of route files, or a route config file whose string literals
   * are route paths (`app/routes.ts`).
   */
  kind: 'directory' | 'file';
  convention: RouteConvention;
  /**
   * File proving the routes are declared by files, from the project root:
   * TanStack Router's generated route tree.
   */
  markerPath?: string;
};

/** A router declaring its routes in files. */
export type FileRouter = {
  name: string;
  /** Packages selecting the router, one being enough. */
  packages: readonly string[];
  /** Where it declares its routes; the existing ones are read. */
  sources: readonly RouteSource[];
  /**
   * The Intlayer proxy serves the default locale from its segment
   * (`/about` → `/en/about`), so a required segment fits every path mode.
   */
  isDefaultLocaleRewritten?: boolean;
};

const ROUTE_GROUP = /^\(.+\)$/;

const TANSTACK_ROUTER: RouteConvention = {
  segments: [
    { pattern: /^\{-\$(?<param>\w+)\}$/, isOptional: true },
    { pattern: /^\$(?<param>\w+)$/, isOptional: false },
    { pattern: /^\{\$(?<param>\w+)\}$/, isOptional: false },
  ],
  suggestedSegments: { optional: '{-$locale}', required: '$locale' },
  transparentName: /^(?:\(.+\)|_.*)$/,
  ignoredName: /^-/,
  isFlat: true,
  isNested: true,
};

const REACT_ROUTER_CONFIG: RouteConvention = {
  segments: [
    { pattern: /^:(?<param>\w+)\?$/, isOptional: true },
    { pattern: /^:(?<param>\w+)$/, isOptional: false },
  ],
  suggestedSegments: { optional: ':locale?', required: ':locale' },
};

const REACT_ROUTER_FLAT: RouteConvention = {
  segments: [
    { pattern: /^\(\$(?<param>\w+)\)$/, isOptional: true },
    { pattern: /^\$(?<param>\w+)$/, isOptional: false },
  ],
  suggestedSegments: { optional: '($locale)', required: '$locale' },
  transparentName: /^_/,
  isFlat: true,
};

/** `[[locale]]` and `[locale]`, with an optional matcher (`[[locale=locale]]`). */
const BRACKET_ROUTES: RouteConvention = {
  segments: [
    { pattern: /^\[\[(?<param>\w+)(?:=\w+)?\]\]$/, isOptional: true },
    { pattern: /^\[(?<param>\w+)(?:=\w+)?\]$/, isOptional: false },
  ],
  suggestedSegments: { optional: '[[locale]]', required: '[locale]' },
  transparentName: ROUTE_GROUP,
  isNested: true,
};

const NEXT_ROUTES: RouteConvention = {
  segments: [
    { pattern: /^\[\[\.\.\.(?<param>\w+)\]\]$/, isOptional: true },
    { pattern: /^\[(?<param>\w+)\]$/, isOptional: false },
  ],
  suggestedSegments: { optional: '[[...locale]]', required: '[locale]' },
  transparentName: /^(?:\(.+\)|@.+)$/,
  ignoredName: /^_/,
  isNested: true,
};

const EXPO_ROUTES: RouteConvention = {
  segments: [{ pattern: /^\[(?<param>\w+)\]$/, isOptional: false }],
  suggestedSegments: { required: '[locale]' },
  transparentName: ROUTE_GROUP,
  isNested: true,
};

const ASTRO_ROUTES: RouteConvention = {
  segments: [
    { pattern: /^\[\.\.\.(?<param>\w+)\]$/, isOptional: true },
    { pattern: /^\[(?<param>\w+)\]$/, isOptional: false },
  ],
  suggestedSegments: { optional: '[...locale]', required: '[locale]' },
  ignoredName: /^_/,
  isNested: true,
};

const getDirectorySources = (
  paths: readonly string[],
  convention: RouteConvention,
  markerPath?: string
): RouteSource[] =>
  paths.map((path) => ({ path, kind: 'directory', convention, markerPath }));

/** Routers declaring their routes in files, by priority. */
export const FILE_ROUTERS: readonly FileRouter[] = [
  {
    name: 'TanStack Router',
    packages: [
      '@tanstack/react-router',
      '@tanstack/solid-router',
      '@tanstack/react-start',
      '@tanstack/solid-start',
    ],
    sources: [
      ...getDirectorySources(
        ['src/routes'],
        TANSTACK_ROUTER,
        'src/routeTree.gen.ts'
      ),
      ...getDirectorySources(
        ['app/routes'],
        TANSTACK_ROUTER,
        'app/routeTree.gen.ts'
      ),
    ],
  },
  {
    name: 'React Router',
    packages: ['@react-router/dev', '@remix-run/dev'],
    sources: [
      { path: 'app/routes.ts', kind: 'file', convention: REACT_ROUTER_CONFIG },
      ...getDirectorySources(['app/routes'], REACT_ROUTER_FLAT),
    ],
  },
  {
    name: 'SvelteKit',
    packages: ['@sveltejs/kit'],
    sources: getDirectorySources(['src/routes'], BRACKET_ROUTES),
  },
  {
    name: 'SolidStart',
    packages: ['@solidjs/start'],
    sources: getDirectorySources(['src/routes'], BRACKET_ROUTES),
  },
  {
    name: 'Expo Router',
    packages: ['expo-router'],
    sources: getDirectorySources(['src/app', 'app'], EXPO_ROUTES),
  },
  {
    name: 'Astro',
    packages: ['astro'],
    sources: getDirectorySources(['src/pages'], ASTRO_ROUTES),
  },
  {
    name: 'Next.js',
    packages: ['next', 'vinext'],
    sources: getDirectorySources(
      ['src/app', 'app', 'src/pages', 'pages'],
      NEXT_ROUTES
    ),
    isDefaultLocaleRewritten: true,
  },
];

type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

/** Packages the `package.json` of `baseDir` declares. */
const getDeclaredPackages = (baseDir: string): Set<string> => {
  try {
    const { packageJsonPath } = getPackageJsonPath(baseDir);
    const { dependencies, devDependencies } = JSON.parse(
      readFileSync(packageJsonPath, 'utf8')
    ) as PackageJson;

    return new Set([
      ...Object.keys(dependencies ?? {}),
      ...Object.keys(devDependencies ?? {}),
    ]);
  } catch {
    return new Set();
  }
};

/** Router declaring the routes of the project in `baseDir`, from its dependencies. */
export const detectFileRouter = (baseDir: string): FileRouter | undefined => {
  const declaredPackages = getDeclaredPackages(baseDir);

  return FILE_ROUTERS.find((router) =>
    router.packages.some((packageName) => declaredPackages.has(packageName))
  );
};
