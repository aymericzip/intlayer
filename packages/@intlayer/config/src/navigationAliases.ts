/**
 * Navigation aliases: the application keeps importing its router
 * (`import { Link } from '@tanstack/react-router'`), and the bundler hands it a
 * module re-exporting that router with its navigation exports localized by
 * the `navigation/runtime` of the framework package (lighter than
 * `localize()`).
 *
 * Shared by the bundler integrations (Vite, webpack, Turbopack): each one only
 * decides how its modules are served (virtual module, generated file).
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import type {
  LocaleRouteSegment,
  TanStackLocaleRouteSegment,
} from '@intlayer/types/config';
import { escapeRegExp } from './utils/escapeRegExp';
import { normalizePath } from './utils/normalizePath';

/** How destinations are localized. Plain values only: written in the generated module. */
export type NavigationLocalizeOptions = {
  /**
   * Route segment holding the locale, prepended to absolute destinations, for
   * routers taking route patterns: with `'{-$locale}'`, `'/about'` goes to
   * `'/{-$locale}/about'`.
   */
  prefix?: LocaleRouteSegment;
  /**
   * Route parameter holding the locale in route patterns.
   * @default the parameter of `prefix` (`'{-$lang}'` → `'lang'`), else `'locale'`
   */
  localeParam?: string;
  /** Keys of props and option objects holding a destination. @default ['to', 'href'] */
  keys?: string[];
};

/** How the generated module localizes an export. */
export type NavigationExportKind =
  /** A link component (`Link`): its destination props. */
  | 'component'
  /** A hook (`useNavigate`, `useRouter`): the function, or the navigation methods, it returns. */
  | 'hook'
  /** A navigation function (`goto`) or an object of them (Next.js `Router`), called anywhere. */
  | 'function';

/** A module whose navigation exports are localized. */
export type NavigationAlias = {
  /** Module as the application imports it: `'@tanstack/react-router'`. */
  module: string;
  /**
   * Exports to localize, with their kind: `{ Link: 'component' }`.
   * `'default'` for the default export.
   */
  exports: Readonly<Record<string, NavigationExportKind>>;
  /** Module serving the runtime of the framework: `'react-intlayer/navigation/runtime'`. */
  runtimeModule: string;
  /** How destinations are localized. */
  options?: NavigationLocalizeOptions;
  /**
   * Marks the generated module `'use client'`, for React Server Components:
   * a component rendered from the server then reads the locale on the client.
   */
  isClientModule?: boolean;
  /**
   * Other exports of a client module, re-exported by name: a `'use client'`
   * module cannot use `export *`.
   */
  reexports?: readonly string[];
};

/** Options of the router presets. */
export type NavigationPresetOptions = Pick<
  NavigationLocalizeOptions,
  'keys'
> & {
  /** Exports to localize, with their kind, instead of the preset's. */
  exports?: NavigationAlias['exports'];
};

/** Options of the TanStack Router preset, whose destinations are route patterns. */
export type TanStackRouterNavigationOptions = NavigationPresetOptions &
  Pick<NavigationLocalizeOptions, 'localeParam'> & {
    /**
     * Route segment holding the locale: `'/about'` goes to `'/{-$locale}/about'`
     * and the locale to `params`. Routes under a required `$locale` segment
     * (`prefix-all` mode) take `'$locale'`. Ignored when the routing mode keeps
     * the locale out of the path: `search-params` sets `search.locale`,
     * `no-prefix` leaves destinations alone.
     * @default '{-$locale}'
     */
    prefix?: LocaleRouteSegment<TanStackLocaleRouteSegment>;
    /** UI framework of the router package. @default 'react' */
    framework?: 'react' | 'solid';
  };

const createAlias = (
  module: string,
  framework: string,
  defaultExports: NavigationAlias['exports'],
  {
    exports,
    ...options
  }: NavigationPresetOptions & NavigationLocalizeOptions = {},
  /** Exports re-exported by a client module; makes the module `'use client'`. */
  clientReexports?: readonly string[]
): NavigationAlias => ({
  module,
  exports: exports ?? defaultExports,
  runtimeModule: `${framework}-intlayer/navigation/runtime`,
  ...(Object.keys(options).length > 0 ? { options } : {}),
  ...(clientReexports
    ? { isClientModule: true, reexports: clientReexports }
    : {}),
});

/**
 * TanStack Router: `Link`, `Navigate` and `useNavigate`.
 *
 * @example
 * ```ts
 * intlayer({ navigation: tanstackRouterNavigation({ prefix: '{-$locale}' }) })
 * ```
 */
export const tanstackRouterNavigation = ({
  framework = 'react',
  prefix = '{-$locale}',
  ...options
}: TanStackRouterNavigationOptions = {}): NavigationAlias[] => [
  createAlias(
    `@tanstack/${framework}-router`,
    framework,
    { Link: 'component', Navigate: 'component', useNavigate: 'hook' },
    { prefix, ...options }
  ),
];

/** React Router (`react-router` and `react-router-dom`): `Link`, `NavLink`, `Navigate` and `useNavigate`. */
export const reactRouterNavigation = (
  options?: NavigationPresetOptions
): NavigationAlias[] =>
  ['react-router', 'react-router-dom'].map((module) =>
    createAlias(
      module,
      'react',
      {
        Link: 'component',
        NavLink: 'component',
        Navigate: 'component',
        useNavigate: 'hook',
      },
      options
    )
  );

/**
 * Next.js: `next/link`, `useRouter` from `next/navigation` (App Router) and
 * `next/router` (Pages Router).
 */
export const nextNavigation = (
  options?: NavigationPresetOptions
): NavigationAlias[] => [
  createAlias('next/link', 'next', { default: 'component' }, options, [
    'useLinkStatus',
  ]),
  createAlias('next/navigation', 'next', { useRouter: 'hook' }, options),
  createAlias(
    'next/router',
    'next',
    { default: 'function', useRouter: 'hook' },
    options
  ),
];

/**
 * Vue Router: `RouterLink` and `useRouter`.
 *
 * Templates use the `RouterLink` that `app.use(router)` registers: register
 * the localized one after it, `app.component('RouterLink', RouterLink)`.
 */
export const vueRouterNavigation = (
  options?: NavigationPresetOptions
): NavigationAlias[] => [
  createAlias(
    'vue-router',
    'vue',
    { RouterLink: 'component', useRouter: 'hook' },
    options
  ),
];

/**
 * Solid Router: `A`, `Navigate` and `useNavigate`. Solid Router 2 only has
 * `useNavigate`, links being plain `<a>` elements.
 */
export const solidRouterNavigation = ({
  version = 1,
  ...options
}: NavigationPresetOptions & {
  /** Major version of `@solidjs/router`. @default 1 */
  version?: 1 | 2;
} = {}): NavigationAlias[] => [
  createAlias(
    '@solidjs/router',
    'solid',
    version === 2
      ? { useNavigate: 'hook' }
      : { A: 'component', Navigate: 'component', useNavigate: 'hook' },
    options
  ),
];

/**
 * Expo Router: `Link`, `Redirect`, `useRouter` and `router`. Object forms
 * holding the locale segment (`{ pathname: '/[locale]/about' }`) keep it, the
 * locale going to their `params`.
 */
export const expoRouterNavigation = ({
  localeParam = 'locale',
  ...options
}: NavigationPresetOptions &
  Pick<NavigationLocalizeOptions, 'localeParam'> = {}): NavigationAlias[] => [
  createAlias(
    'expo-router',
    'react-native',
    {
      Link: 'component',
      Redirect: 'component',
      useRouter: 'hook',
      router: 'function',
    },
    { localeParam, ...options }
  ),
];

/** SvelteKit: `goto` from `$app/navigation`. */
export const svelteKitNavigation = (
  options?: NavigationPresetOptions
): NavigationAlias[] => [
  createAlias('$app/navigation', 'svelte', { goto: 'function' }, options),
];

/**
 * Astro: `navigate` from `astro:transitions/client`, the router of
 * `<ClientRouter />`. The `<a>` elements of `.astro` files are localized by
 * the `astro-intlayer` integration itself.
 */
export const astroNavigation = (
  options?: NavigationPresetOptions
): NavigationAlias[] => [
  createAlias(
    'astro:transitions/client',
    'astro',
    { navigate: 'function' },
    options
  ),
];

/** `preact-iso`: `useLocation`, whose `route()` navigates. */
export const preactIsoNavigation = (
  options?: NavigationPresetOptions
): NavigationAlias[] => [
  createAlias('preact-iso', 'preact', { useLocation: 'hook' }, options),
];

/**
 * Whether the imports of `filePath` get the localized modules: application
 * files only. Dependencies keep the native ones, as do virtual modules and the
 * generated modules in `outputDir`.
 */
export const getIsApplicationFile = (
  filePath: string,
  outputDir?: string
): boolean => {
  const normalizedPath = normalizePath(filePath.split('?')[0] ?? filePath);

  return (
    isAbsolute(normalizedPath) &&
    !normalizedPath.includes('/node_modules/') &&
    !(outputDir && normalizedPath.startsWith(`${normalizePath(outputDir)}/`))
  );
};

/** Returns the alias of `specifier`, if one is declared for it. */
export const findNavigationAlias = (
  aliases: readonly NavigationAlias[],
  specifier: string
): NavigationAlias | undefined =>
  aliases.find((alias) => alias.module === specifier);

/**
 * Directory of the generated modules, for bundlers serving them as files
 * (webpack, Turbopack, Metro): next to `mainDir`, not inside, since builds
 * clean `mainDir` in other processes.
 *
 * @deprecated Read `configuration.system.navigationDir`.
 */
export const getNavigationAliasesDir = (mainDir: string): string =>
  join(dirname(mainDir), 'navigation');

/** File name of the generated module of an alias: `next/link` → `next-link.mjs`. */
export const getNavigationAliasFileName = (alias: NavigationAlias): string =>
  `${alias.module.replace(/^[@$]/, '').replace(/[^a-zA-Z0-9]+/g, '-')}.mjs`;

/** Name of the binding holding the native value of an export. */
const getNativeName = (exportName: string): string =>
  exportName === 'default'
    ? 'nativeDefault'
    : `native${exportName.charAt(0).toUpperCase()}${exportName.slice(1)}`;

/** Runtime helper localizing each kind of export. */
const RUNTIME_HELPERS: Record<NavigationExportKind, string> = {
  component: 'localizeComponent',
  hook: 'localizeHook',
  function: 'localizeFunction',
};

/**
 * Runtime factory of the destination localizer, for non-default options:
 * route patterns are only bundled for the routers taking them.
 */
const getLocalizerFactory = ({
  prefix,
  localeParam,
  keys,
}: NavigationLocalizeOptions = {}): string | undefined => {
  if (prefix !== undefined || localeParam !== undefined) {
    return 'createRoutePatternLocalizer';
  }

  return keys ? 'createDestinationLocalizer' : undefined;
};

/**
 * Source of the module served in place of `alias.module`: every export of the
 * native module, with `alias.exports` localized by the runtime helper of
 * their kind. A named export declared here takes precedence over the same
 * name in `export *`; client modules re-export `alias.reexports` by name.
 */
export const getNavigationAliasModuleCode = (
  alias: NavigationAlias
): string => {
  const module = JSON.stringify(alias.module);
  const exportEntries = Object.entries(alias.exports);
  const namedExports = exportEntries.filter(([name]) => name !== 'default');
  const defaultKind = alias.exports.default;
  const localizerFactory = getLocalizerFactory(alias.options);
  const localizerArgument = localizerFactory ? ', destinationLocalizer' : '';

  const runtimeImports = [
    ...new Set([
      ...(localizerFactory ? [localizerFactory] : []),
      ...exportEntries.map(([, kind]) => RUNTIME_HELPERS[kind]),
    ]),
  ].sort();

  const nativeImports = [
    defaultKind ? getNativeName('default') : '',
    namedExports.length > 0
      ? `{ ${namedExports.map(([name]) => `${name} as ${getNativeName(name)}`).join(', ')} }`
      : '',
  ].filter(Boolean);

  const localizeExport = (name: string, kind: NavigationExportKind): string =>
    `/* @__PURE__ */ ${RUNTIME_HELPERS[kind]}(${getNativeName(name)}${localizerArgument})`;

  return [
    ...(alias.isClientModule ? ["'use client';", ''] : []),
    `// Generated by Intlayer: ${alias.module} with localized navigation.`,
    `import { ${runtimeImports.join(', ')} } from ${JSON.stringify(alias.runtimeModule)};`,
    ...(nativeImports.length > 0
      ? [`import ${nativeImports.join(', ')} from ${module};`]
      : []),
    '',
    ...(alias.isClientModule
      ? alias.reexports?.length
        ? [`export { ${alias.reexports.join(', ')} } from ${module};`]
        : []
      : [`export * from ${module};`]),
    ...(localizerFactory
      ? [
          `const destinationLocalizer = /* @__PURE__ */ ${localizerFactory}(${JSON.stringify(alias.options)});`,
        ]
      : []),
    ...namedExports.map(
      ([name, kind]) => `export const ${name} = ${localizeExport(name, kind)};`
    ),
    ...(defaultKind
      ? [`export default ${localizeExport('default', defaultKind)};`]
      : []),
    '',
  ].join('\n');
};

/** Generated modules checked in this process. */
const checkedModules = new Set<string>();

/**
 * Writes the localized module of `alias` in `outputDir` unless it is already
 * up to date, and returns its path. Bundlers caching their file system reads
 * (Turbopack, Metro) need it written before the build starts.
 */
export const ensureNavigationAliasModule = (
  outputDir: string,
  alias: NavigationAlias
): string => {
  const filePath = join(outputDir, getNavigationAliasFileName(alias));

  if (checkedModules.has(filePath)) return filePath;

  const code = getNavigationAliasModuleCode(alias);

  if (!existsSync(filePath) || readFileSync(filePath, 'utf8') !== code) {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, code);
  }

  checkedModules.add(filePath);

  return filePath;
};

/**
 * Points the imports of aliased modules to their localized module, in the
 * source of an application file: static imports and re-exports starting a
 * line, and dynamic `import()`. For bundlers without a resolver hook
 * (Turbopack); with one, resolve the specifier instead.
 *
 * Returns `undefined` when nothing is imported from an aliased module.
 */
export const rewriteNavigationAliasImports = (
  code: string,
  aliases: readonly NavigationAlias[],
  getSpecifier: (alias: NavigationAlias) => string
): string | undefined => {
  const modules = aliases.map((alias) => escapeRegExp(alias.module));

  if (modules.length === 0) return undefined;

  const moduleGroup = `(?:${modules.join('|')})`;
  const pattern = new RegExp(
    [
      // `import … from 'x'`, `export … from 'x'`, `import 'x'`
      String.raw`(^[ \t]*(?:(?:import|export)\b[^'"\x60;]*?\bfrom\s*|import\s*))(['"])(${moduleGroup})\2`,
      // `import('x')`
      String.raw`(\bimport\s*\(\s*)(['"])(${moduleGroup})\5`,
    ].join('|'),
    'gm'
  );

  let hasChanged = false;

  const rewritten = code.replace(
    pattern,
    (
      match,
      staticPrefix: string | undefined,
      staticQuote: string | undefined,
      staticModule: string | undefined,
      dynamicPrefix: string | undefined,
      dynamicQuote: string | undefined,
      dynamicModule: string | undefined
    ) => {
      const prefix = staticPrefix ?? dynamicPrefix;
      const quote = staticQuote ?? dynamicQuote;
      const module = staticModule ?? dynamicModule;
      const alias = module ? findNavigationAlias(aliases, module) : undefined;

      if (!alias || prefix === undefined || !quote) return match;

      hasChanged = true;

      return `${prefix}${quote}${getSpecifier(alias)}${quote}`;
    }
  );

  return hasChanged ? rewritten : undefined;
};
