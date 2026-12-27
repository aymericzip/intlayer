import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';
import {
  I18NEXT_CALLERS,
  NEXT_I18NEXT_CALLERS,
  REACT_I18NEXT_CALLERS,
} from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import { runOnce } from '@intlayer/engine/utils';
import type { NextConfig } from 'next';
import { withIntlayer } from 'next-intlayer/server';
import {
  getIsRootParamsSupported,
  getProjectNextVersion,
} from './getIsRootParamsSupported';
import {
  NEXT_I18NEXT_CONFIG_ENV_KEY,
  readNextI18nextRuntimeOptions,
} from './readNextI18nextConfig';

/**
 * `require` that works in both the CJS and ESM builds of this plugin.
 * `import.meta.url` is rewritten to the module path in the CJS output by the
 * bundler, so `createRequire` resolves correctly in either format.
 */
const compatRequire = createRequire(import.meta.url);

/** next-i18next export subpaths, each served by the same compat subpath. */
const NEXT_I18NEXT_SUBPATHS = [
  'client',
  'icu',
  'middleware',
  'mf2',
  'pages',
  'pages/serverSideTranslations',
  'proxy',
  'server',
] as const;

/** react-i18next export subpaths, each served by the same compat subpath. */
const REACT_I18NEXT_SUBPATHS = [
  'IcuTransWithoutContext',
  'initReactI18next',
  'TransWithoutContext',
] as const;

/**
 * Maps each original import specifier (next-i18next, react-i18next, i18next)
 * and export subpath to the `@intlayer/*` specifier that serves it instead.
 *
 * `next-i18next/serverSideTranslations` is the v15 location of
 * `next-i18next/pages/serverSideTranslations`.
 */
const ALIAS_ENTRIES: { request: string; replacement: string }[] = [
  { request: 'next-i18next', replacement: '@intlayer/next-i18next' },
  ...NEXT_I18NEXT_SUBPATHS.map((subpath) => ({
    request: `next-i18next/${subpath}`,
    replacement: `@intlayer/next-i18next/${subpath}`,
  })),
  {
    request: 'next-i18next/serverSideTranslations',
    replacement: '@intlayer/next-i18next/pages/serverSideTranslations',
  },
  { request: 'react-i18next', replacement: '@intlayer/react-i18next' },
  ...REACT_I18NEXT_SUBPATHS.map((subpath) => ({
    request: `react-i18next/${subpath}`,
    replacement: `@intlayer/react-i18next/${subpath}`,
  })),
  { request: 'i18next', replacement: '@intlayer/i18next' },
];

/**
 * Swaps the adapter's default root-param reader, which reads none, for the
 * one importing `next/root-params`. Only applied when the installed Next.js
 * supports root params (see `getIsRootParamsSupported`).
 */
export const ROOT_PARAM_ALIAS_ENTRY: { request: string; replacement: string } =
  {
    request: '@intlayer/next-i18next/server/root-param',
    replacement: '@intlayer/next-i18next/server/next-root-param',
  };

/**
 * Split a package specifier into its package name and export subpath.
 *
 * @param specifier - e.g. `@intlayer/react-i18next` or `i18next`.
 * @returns `{ packageName, exportKey }` where `exportKey` is the `exports` map
 * key (`.` for the package root).
 */
const splitSpecifier = (
  specifier: string
): { packageName: string; exportKey: string } => {
  const segments = specifier.split('/');
  const packageName = specifier.startsWith('@')
    ? segments.slice(0, 2).join('/')
    : (segments[0] ?? specifier);
  const subpath = specifier.slice(packageName.length);
  return { packageName, exportKey: subpath === '' ? '.' : `.${subpath}` };
};

/**
 * Packages Next.js must bundle rather than externalize on the server.
 *
 * Pages Router keeps `node_modules` packages external by default, and its
 * externals handler re-emits the *original* request (`require('next-i18next')`)
 * even after the alias resolved it, so Node would load the real library at
 * runtime. Transpiled packages are always bundled, so the alias applies.
 */
export const TRANSPILED_PACKAGES: string[] = [
  ...new Set(
    ALIAS_ENTRIES.flatMap(({ request, replacement }) => [
      splitSpecifier(request).packageName,
      splitSpecifier(replacement).packageName,
    ])
  ),
];

/**
 * Resolve the absolute path of a package export, preferring the ESM (`import`)
 * condition so Turbopack and modern bundlers load the `.mjs` build (which keeps
 * the `"use client"` directives) rather than the CommonJS fallback.
 *
 * Both Turbopack and webpack ignore alias values that are bare package
 * specifiers, so the aliases must point at real files.
 *
 * @param specifier - Package specifier, e.g. `@intlayer/react-i18next`.
 * @returns Absolute path to the resolved module file.
 */
const resolveEsmPath = (specifier: string): string => {
  const { packageName, exportKey } = splitSpecifier(specifier);
  const packageJson = compatRequire(`${packageName}/package.json`) as {
    exports?: Record<
      string,
      string | { import?: string; require?: string; default?: string }
    >;
  };
  const packageDir = dirname(
    compatRequire.resolve(`${packageName}/package.json`)
  );

  const exportEntry = packageJson.exports?.[exportKey];
  const relativeFile =
    typeof exportEntry === 'string'
      ? exportEntry
      : (exportEntry?.import ?? exportEntry?.require ?? exportEntry?.default);

  // Fall back to Node resolution if the exports map is unexpected.
  if (!relativeFile) return compatRequire.resolve(specifier);

  return resolve(packageDir, relativeFile);
};

/**
 * Format an absolute path as a project-root-relative specifier (prefixed with
 * `./` and using forward slashes). Turbopack only honours `resolveAlias` values
 * that are project-root-relative paths — bare specifiers are ignored and
 * absolute paths are misread as root-relative. Mirrors `withIntlayer`'s
 * Turbopack alias formatter.
 *
 * @param absolutePath - Absolute path to the target module file.
 * @returns Relative specifier such as `./node_modules/@intlayer/react-i18next/...`.
 */
const toTurbopackAlias = (absolutePath: string): string =>
  `./${relative(process.cwd(), absolutePath).split(sep).join('/')}`;

/** Options of {@link withNextI18n}. */
export type WithNextI18nOptions = {
  /**
   * Path of the next-i18next config; defaults to `I18NEXT_DEFAULT_CONFIG_PATH`,
   * then `./next-i18next.config.js`.
   */
  i18nConfigPath?: string;
};

/**
 * A Next.js plugin for next-i18next compat that wraps `withIntlayer` and
 * configures resolve aliases so `next-i18next` imports are served by
 * `@intlayer/next-i18next`.
 *
 * The i18next options of `next-i18next.config.js` the runtime needs (e.g.
 * `fallbackNS`) are inlined through `env`, so pages honor them without
 * passing the config to `appWithTranslation` or `serverSideTranslations`.
 *
 * @example
 * ```ts
 * // next.config.ts
 * import { withNextI18n } from '@intlayer/next-i18next/plugin';
 *
 * export default withNextI18n(nextConfig);
 * ```
 */
export const withNextI18n = async (
  baseNextConfig: NextConfig | Promise<NextConfig> = {},
  { i18nConfigPath }: WithNextI18nOptions = {}
): Promise<NextConfig> => {
  const nextConfig = await baseNextConfig;
  const intlayerConfig = getConfiguration();
  const appLogger = getAppLogger(intlayerConfig);

  runOnce(
    join(
      intlayerConfig.system.baseDir,
      '.intlayer',
      'cache',
      'intlayer-issues-invitation.lock'
    ),
    () => {
      appLogger([
        colorize(
          'Please report any issues you met on GitHub:',
          ANSIColors.GREY
        ),
        colorize(
          'https://github.com/aymericzip/intlayer/issues',
          ANSIColors.GREY_LIGHT
        ),
      ]);
    },
    {
      cacheTimeoutMs: 1000 * 60 * 60, // 1 hour
    }
  );

  let runtimeI18nextOptions: Record<string, unknown> | undefined;
  try {
    runtimeI18nextOptions = readNextI18nextRuntimeOptions(i18nConfigPath);
  } catch (error) {
    appLogger(
      `${colorize('next-i18next.config', ANSIColors.CYAN)} could not be loaded, its options are ignored: ${String(error)}`,
      { level: 'warn' }
    );
  }

  const customWebpack = nextConfig.webpack;

  const aliasEntries = getIsRootParamsSupported(
    nextConfig,
    getProjectNextVersion()
  )
    ? [...ALIAS_ENTRIES, ROOT_PARAM_ALIAS_ENTRY]
    : ALIAS_ENTRIES;

  const resolvedTargets = aliasEntries.map(({ request, replacement }) => ({
    request,
    absolutePath: resolveEsmPath(replacement),
  }));

  // Webpack resolves aliases from absolute paths. The `$` suffix makes each
  // key an exact match: a bare `next-i18next` key would also rewrite
  // `next-i18next/<subpath>` to the unresolvable `<file>/<subpath>`.
  const webpackAlias = Object.fromEntries(
    resolvedTargets.map(({ request, absolutePath }) => [
      `${request}$`,
      absolutePath,
    ])
  );

  // Turbopack only honours project-root-relative `./` paths.
  const turboAlias = Object.fromEntries(
    resolvedTargets.map(({ request, absolutePath }) => [
      request,
      toTurbopackAlias(absolutePath),
    ])
  );

  const aliasConfig = {
    webpack: (config: any, options: any) => {
      config.resolve.alias = {
        ...config.resolve.alias,
        ...webpackAlias,
      };

      if (typeof customWebpack === 'function') {
        return customWebpack(config, options);
      }
      return config;
    },
  };

  const mergedConfig: NextConfig = {
    ...nextConfig,
    ...aliasConfig,
    transpilePackages: [
      ...new Set([
        ...(nextConfig.transpilePackages ?? []),
        ...TRANSPILED_PACKAGES,
      ]),
    ],
    env: {
      ...nextConfig.env,
      ...(runtimeI18nextOptions && {
        [NEXT_I18NEXT_CONFIG_ENV_KEY]: JSON.stringify(runtimeI18nextOptions),
      }),
    },
    turbopack: {
      ...(nextConfig.turbopack ?? {}),
      resolveAlias: {
        ...(nextConfig.turbopack?.resolveAlias ?? {}),
        ...turboAlias,
      },
    },
  };

  // `i18next` is aliased too, so its callers (`i18n.getFixedT`) are analysed
  return await withIntlayer(mergedConfig, {
    compatCallers: [
      ...REACT_I18NEXT_CALLERS,
      ...NEXT_I18NEXT_CALLERS,
      ...I18NEXT_CALLERS,
    ],
  });
};

/** @deprecated Use {@link withNextI18n} instead. */
export const createNextI18n =
  (i18nConfigPath?: string) =>
  (nextConfig?: NextConfig): Promise<NextConfig> =>
    withNextI18n(nextConfig, { i18nConfigPath });

/** @deprecated Use {@link withNextI18n} instead. */
export const createNextI18nPlugin = createNextI18n;

/** @deprecated Use {@link withNextI18n} instead. */
export const withI18next = createNextI18n();

// The factory stays the default export, as in `next-intl/plugin`
export default createNextI18n;
