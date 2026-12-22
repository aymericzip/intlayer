import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';
import {
  type CallerDescriptor,
  requiresDictionaryRegistry,
  toSwcExtraCallers,
} from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { COMPILER_ENABLED, IMPORT_MODE } from '@intlayer/config/defaultValues';
import {
  createDynamicEntryFilter,
  resolvePackageEsmEntry,
} from '@intlayer/config/dictionaryPreload';
import {
  formatDictionarySelectorEnvVar,
  formatNodeTypeToEnvVar,
  formatOptimizedNestingEnvVar,
  getConfigEnvVars,
} from '@intlayer/config/envVars';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import {
  ensureNavigationAliasModule,
  type NavigationAlias,
  nextNavigation,
} from '@intlayer/config/navigationAliases';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import {
  compareVersions,
  getAlias,
  getHasDictionarySelector,
  getProjectRequire,
  getUnusedNodeTypes,
  normalizePath,
  resolveCompatCallers,
} from '@intlayer/config/utils';
import { getNestedDictionaryGraph } from '@intlayer/core/dictionaryManipulator';
import {
  formatProxyEnabledMessage,
  resolveProxyMode,
} from '@intlayer/core/localization';
import { prepareIntlayer } from '@intlayer/engine/build';
import { logConfigDetails } from '@intlayer/engine/cli';
import { checkLocaleRoutes } from '@intlayer/engine/localeRoutes';
import {
  buildComponentFilesList,
  runOnce,
  startContentWatcher,
} from '@intlayer/engine/utils';
import { getDictionaries } from '@intlayer/entry';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { defu } from 'defu';
import type { NextConfig } from 'next';
import type { NextJsWebpackConfig } from 'next/dist/server/config-shared';
import nextPackageJSON from 'next/package.json' with { type: 'json' };
import {
  type FieldRenameMapByDictionaryKey,
  getIsPurgePipelineAvailable,
  prepareSwcOptimization,
  readSwcRegistryDictionaryKeys,
  resolveSwcLogLevel,
} from './prepareSwcOptimization';
import {
  getIsSwcPluginSupported,
  getSwcPluginPackageSpecifier,
  SUPPORTED_SWC_PLUGIN_NEXT_VERSIONS,
} from './swcPluginCompatibility';

export {
  getIsSwcPluginSupported,
  MINIMUM_SWC_PLUGIN_NEXT_VERSION,
} from './swcPluginCompatibility';

/**
 * Resolve the Next.js version from the *user's* project at runtime.
 * A static `import from 'next/package.json'` would resolve relative to
 * next-intlayer's own node_modules, which may differ in a monorepo.
 */
const getNextVersionFlags = (intlayerConfig: IntlayerConfig) => {
  let nextVersion = nextPackageJSON.version;

  try {
    const requireFunction =
      intlayerConfig.build?.require ?? getProjectRequire();
    const pkg = requireFunction('next/package.json') as { version: string };
    nextVersion = pkg.version;
  } catch {
    // keep default
  }

  return {
    nextVersion,
    isGteNext13: compareVersions(nextVersion, '≥', '13.0.0'),
    isGteNext15: compareVersions(nextVersion, '≥', '15.0.0'),
    isGteNext16: compareVersions(nextVersion, '≥', '16.0.0'),
    isTurbopackStable: compareVersions(nextVersion, '≥', '15.3.0'),
    /**
     * Whether this Next.js release can load the `@intlayer/swc` Wasm plugin.
     * See {@link getIsSwcPluginSupported}.
     */
    isSwcPluginSupported: getIsSwcPluginSupported(nextVersion),
  };
};

// Check if the SWC plugin binary matching this Next.js version is available
const getIsSwcPluginAvailable = (
  intlayerConfig: IntlayerConfig,
  nextVersion: string
) => {
  try {
    const requireFunction =
      intlayerConfig.build?.require ?? getProjectRequire();
    // On an unsupported version, still report whether the package is installed
    requireFunction.resolve(
      getSwcPluginPackageSpecifier(nextVersion) ?? '@intlayer/swc'
    );
    return true;
  } catch (_e) {
    return false;
  }
};

// Check if Babel plugin is available
const getIsBabelExtractPluginAvailable = (intlayerConfig: IntlayerConfig) => {
  try {
    const requireFunction =
      intlayerConfig.build?.require ?? getProjectRequire();
    requireFunction.resolve('@intlayer/babel');
    return true;
  } catch (_e) {
    return false;
  }
};

const resolvePluginPath = (
  pluginPath: string,
  intlayerConfig: IntlayerConfig,
  isTurbopackEnabled: boolean
): string => {
  const requireFunction = intlayerConfig.build?.require ?? getProjectRequire();
  const pluginPathResolved = requireFunction?.resolve(pluginPath);

  if (isTurbopackEnabled)
    // Relative path for turbopack
    return normalizePath(`./${relative(process.cwd(), pluginPathResolved)}`);

  // Absolute path for webpack
  return pluginPathResolved;
};

/**
 * Extensions the extraction loader is registered for.
 *
 * The compiler reads its content out of JSX — element text and the
 * translatable attributes — so a file with no JSX in it has nothing to give,
 * and `*.ts` is left out. `*.js` is in because a plain-JavaScript Next.js app
 * writes its components there.
 */
const EXTRACTOR_LOADER_EXTENSIONS = ['tsx', 'jsx', 'js'] as const;

/**
 * The subset safe to register as a Turbopack rule on any Next.js version.
 *
 * Turbopack rules match every module it processes, dependencies included, and
 * only Next.js 16 can express "skip `node_modules`" (see
 * {@link TURBOPACK_PROJECT_FILES_CONDITION}). Below that, `*.js` would hand
 * every dependency file to a Node loader worker, so it is left out rather than
 * made to cost a cold dev start.
 */
const TURBOPACK_ALWAYS_SAFE_EXTENSIONS = ['tsx', 'jsx'] as const;

/**
 * Restricts a Turbopack rule to the project's own files. `foreign` is
 * Turbopack's builtin condition for a module inside `node_modules`.
 *
 * Only understood from Next.js 16 on — earlier releases carry no `condition`
 * field on a rule at all.
 */
const TURBOPACK_PROJECT_FILES_CONDITION = { not: 'foreign' } as const;

/** Mode reported to the extraction loader, which cannot read the command. */
type ExtractorLoaderMode = 'dev' | 'build';

/**
 * Whether the Intlayer compiler should extract content for this command.
 *
 * Mirrors `getExtractPluginOptions`, which the loader re-evaluates on its side:
 * this is only about not registering a loader that would do nothing.
 */
const getIsCompilerEnabled = (
  intlayerConfig: IntlayerConfig,
  isDevCommand: boolean
): boolean => {
  const enabled = intlayerConfig.compiler?.enabled ?? COMPILER_ENABLED;

  if (enabled === 'build-only') return !isDevCommand;

  return enabled !== false;
};

/**
 * Describes the extraction loader for both bundlers, or `null` when the
 * compiler is off or `@intlayer/babel` is not installed.
 *
 * The loader replaces the `babel.config.js` the compiler used to need on
 * Next.js: Turbopack never reads a Babel config, and on webpack the mere
 * presence of one opts the whole project out of SWC — including the
 * `@intlayer/swc` optimize pass.
 */
const getExtractorLoader = (
  intlayerConfig: IntlayerConfig,
  isTurbopackEnabled: boolean,
  isDevCommand: boolean
): { loaderPath: string; mode: ExtractorLoaderMode } | null => {
  if (!getIsCompilerEnabled(intlayerConfig, isDevCommand)) return null;
  if (!getIsBabelExtractPluginAvailable(intlayerConfig)) return null;

  try {
    return {
      loaderPath: resolvePluginPath(
        'next-intlayer/extractor-loader',
        intlayerConfig,
        isTurbopackEnabled
      ),
      mode: isDevCommand ? 'dev' : 'build',
    };
  } catch {
    // An installed `next-intlayer` that cannot resolve its own subpath means a
    // version predating the loader — the Babel setup still applies there.
    return null;
  }
};

/** Extensions of the application files whose router imports are localized. */
const NAVIGATION_LOADER_EXTENSIONS = ['tsx', 'jsx', 'ts', 'js'] as const;

/**
 * Before Next.js 16, Turbopack rules cannot leave `node_modules` out: `*.js`
 * would hand every dependency file to a Node loader worker.
 */
const NAVIGATION_LOADER_SAFE_EXTENSIONS = ['tsx', 'jsx', 'ts'] as const;

/** What the navigation loader needs, for both bundlers. */
type NavigationLoader = {
  loaderPath: string;
  options: { aliases: NavigationAlias[]; outputDir: string };
};

/**
 * Describes the loader localizing the application's router imports (see
 * `navigationLoader`), or `null` without navigation aliases.
 */
const getNavigationLoader = (
  intlayerConfig: IntlayerConfig,
  isTurbopackEnabled: boolean,
  navigation: WithIntlayerOptions['navigation']
): NavigationLoader | null => {
  const aliases = navigation === true ? nextNavigation() : navigation || [];

  if (aliases.length === 0) return null;

  try {
    const loaderPath = resolvePluginPath(
      'next-intlayer/navigation-loader',
      intlayerConfig,
      isTurbopackEnabled
    );
    const outputDir = intlayerConfig.system.navigationDir;

    // Written before the build: Turbopack caches its file system reads, a
    // module the loader writes during the build would not resolve
    for (const alias of aliases) {
      ensureNavigationAliasModule(outputDir, alias);
    }

    return {
      loaderPath,
      options: { aliases: [...aliases], outputDir },
    };
  } catch {
    return null;
  }
};

/** What the dynamic entry loader needs, for both bundlers. */
type DynamicEntryLoader = {
  loaderPath: string;
  /** Absolute path of the `react-intlayer/dynamic-entry` ESM build. */
  runtimePath: string;
  /** Matches the generated `<key>.mjs` entry points, not their JSON chunks. */
  entryFilter: RegExp;
};

/**
 * Whether the dynamic entry points can await their locale chunk in the browser
 * bundle only, while the server bundles keep them synchronous.
 *
 * - webpack: from Next.js 15. Next.js 14 reads whether a Client Component is an
 *   async module from the server build alone, so React receives the promise of
 *   the module and throws (error #306).
 * - Turbopack: from Next.js 16. Earlier releases cannot restrict a loader to the
 *   browser.
 */
export const supportsDynamicEntryLoader = (
  nextVersion: string,
  isTurbopackEnabled: boolean
): boolean =>
  compareVersions(nextVersion, '≥', isTurbopackEnabled ? '16.0.0' : '15.0.0');

/**
 * Describes the loader making the generated dynamic entry points wait for
 * their locale chunk in the browser bundle (see `dynamicEntryLoader`), or
 * `null` when the installed packages predate it.
 *
 * The runtime is resolved from this package, which depends on
 * `react-intlayer`: the application may not, and must share its chunk cache.
 */
const getDynamicEntryLoader = (
  intlayerConfig: IntlayerConfig,
  isTurbopackEnabled: boolean
): DynamicEntryLoader | null => {
  try {
    return {
      loaderPath: resolvePluginPath(
        'next-intlayer/dynamic-entry-loader',
        intlayerConfig,
        isTurbopackEnabled
      ),
      runtimePath: resolvePackageEsmEntry(
        createRequire(import.meta.url),
        'react-intlayer',
        './dynamic-entry'
      ),
      entryFilter: createDynamicEntryFilter(
        intlayerConfig.system.dynamicDictionariesDir
      ),
    };
  } catch {
    return null;
  }
};

/**
 * Reports the compiler state once per command: enabled when `@intlayer/babel`
 * can run the extraction, or a recommendation to install it otherwise.
 *
 * Only an enabled compiler is reported: disabling it is an explicit
 * configuration choice, so announcing it on every run adds noise.
 */
const logCompilerStatus = (
  intlayerConfig: IntlayerConfig,
  isDevCommand: boolean
): void => {
  if (!getIsCompilerEnabled(intlayerConfig, isDevCommand)) return;

  const logger = getAppLogger(intlayerConfig);

  runOnce(
    join(
      intlayerConfig.system.cacheDir,
      'intlayer-compiler-plugin-enabled.lock'
    ),
    () => {
      if (getIsBabelExtractPluginAvailable(intlayerConfig)) {
        logger('Intlayer compiler enabled');
        return;
      }

      logger(
        [
          colorize('Recommended: Install', ANSIColors.GREY),
          colorize('@intlayer/babel', ANSIColors.GREY_LIGHT),
          colorize(
            'package to enable the Intlayer compiler. See documentation:',
            ANSIColors.GREY
          ),
          colorize('https://intlayer.org/doc/compiler', ANSIColors.GREY_LIGHT),
        ],
        { level: 'warn' }
      );
    },
    {
      cacheTimeoutMs: 1000 * 30, // 30 seconds
    }
  );
};

/** Entry files Next.js loads as the request proxy (`middleware` before 16). */
const PROXY_FILE_NAMES = ['proxy', 'middleware'];

const PROXY_FILE_EXTENSIONS = ['ts', 'tsx', 'mts', 'js', 'jsx', 'mjs'];

/**
 * Whether the application registers the Intlayer proxy: a `proxy` or
 * `middleware` file, at the project root or in `src/`, importing next-intlayer.
 */
const getIsIntlayerProxyRegistered = (baseDir: string): boolean =>
  [baseDir, join(baseDir, 'src')].some((directory) =>
    PROXY_FILE_NAMES.some((fileName) =>
      PROXY_FILE_EXTENSIONS.some((extension) => {
        const proxyFilePath = join(directory, `${fileName}.${extension}`);

        return (
          existsSync(proxyFilePath) &&
          readFileSync(proxyFilePath, 'utf-8').includes('next-intlayer')
        );
      })
    )
  );

/**
 * Announces the locale-routing proxy when `next start` boots.
 *
 * The middleware module announces itself on `next dev` only: in production it
 * is re-evaluated on every edge cold start. The production server reads the
 * Next config once, so the line is emitted here instead.
 */
const logProxyStatus = (intlayerConfig: IntlayerConfig): void => {
  if (resolveProxyMode(intlayerConfig.routing.enableProxy) === 'disabled') {
    return;
  }

  if (!getIsIntlayerProxyRegistered(intlayerConfig.system.baseDir)) return;

  runOnce(
    join(intlayerConfig.system.cacheDir, 'intlayer-proxy-enabled.lock'),
    () => {
      // Production never suppresses the stored locale
      getAppLogger(intlayerConfig)(formatProxyEnabledMessage(false), {
        level: 'info',
      });
    },
    {
      cacheTimeoutMs: 1000 * 5, // dedupes the config evaluations of one boot
    }
  );
};

type GetPruneConfigParams = {
  intlayerConfig: IntlayerConfig;
  isBuildCommand: boolean;
  isTurbopackEnabled: boolean;
  isGteNext13: boolean;
  /** Whether the resolved Next.js version can load the Wasm plugin. */
  isSwcPluginSupported: boolean;
  /** Resolved Next.js version, reported when the plugin has to stand down. */
  nextVersion: string;
  compatCallers?: CallerDescriptor[];
  fieldRenameMap?: FieldRenameMapByDictionaryKey;
};

const getPruneConfig = ({
  intlayerConfig,
  isBuildCommand,
  isTurbopackEnabled,
  isGteNext13,
  isSwcPluginSupported,
  nextVersion,
  compatCallers,
  fieldRenameMap,
}: GetPruneConfigParams): Partial<NextConfig> => {
  const { optimize, minify, purge } = intlayerConfig.build;
  const importMode = intlayerConfig.dictionary?.importMode;
  const {
    dictionariesDir,
    unmergedDictionariesDir,
    dynamicDictionariesDir,
    fetchDictionariesDir,
    mainDir,
    cacheDir,
  } = intlayerConfig.system;
  const logger = getAppLogger(intlayerConfig);

  if (optimize === false) {
    return {};
  }
  if (optimize === undefined && !isBuildCommand) {
    return {};
  }

  if (!isGteNext13) return {};

  const isSwcPluginAvailable = getIsSwcPluginAvailable(
    intlayerConfig,
    nextVersion
  );

  runOnce(
    join(cacheDir, 'intlayer-prune-plugin-enabled.lock'),
    () => {
      if (isSwcPluginAvailable && !isSwcPluginSupported) {
        logger(
          [
            `Build optimization ${colorize('disabled', ANSIColors.GREY_DARK)}:`,
            colorize('@intlayer/swc', ANSIColors.GREY_LIGHT),
            colorize(
              `cannot run on Next.js ${nextVersion} — no build of the plugin loads`,
              ANSIColors.GREY
            ),
            colorize('in its bundled SWC. Supported: Next.js', ANSIColors.GREY),
            colorize(SUPPORTED_SWC_PLUGIN_NEXT_VERSIONS, ANSIColors.BLUE),
          ],
          { level: 'warn' }
        );
      } else if (isSwcPluginAvailable) {
        logger([
          `Build optimization ${colorize('enabled', ANSIColors.GREEN)}`,
          colorize(`(import mode:`, ANSIColors.GREY_DARK),
          colorize(importMode ?? IMPORT_MODE, ANSIColors.BLUE),
          colorize(`)`, ANSIColors.GREY_DARK),
        ]);

        // The purge / minify pipeline stands down — with its own explanation —
        // when `@intlayer/babel` (which runs it) is not resolvable. The editor
        // only stands the field-rename step down, not the pipeline.
        const isPurgePipelineEnabled =
          getIsPurgePipelineAvailable(intlayerConfig);

        // The purge pipeline reports the field-rename step standing down when
        // the editor is enabled, so this line stays a plain one.
        if (isPurgePipelineEnabled && minify) {
          logger(
            `Dictionary minification ${colorize('enabled', ANSIColors.GREEN)}`
          );
        }

        if (isPurgePipelineEnabled && purge) {
          logger(
            `Dictionary purge unused keys ${colorize('enabled', ANSIColors.GREEN)}`
          );
        }
      } else {
        logger([
          colorize('Recommended: Install', ANSIColors.GREY),
          colorize('@intlayer/swc', ANSIColors.GREY_LIGHT),
          colorize(
            'package to enable build optimization. See documentation:',
            ANSIColors.GREY
          ),
          colorize(
            'https://intlayer.org/docs/bundle-optimization',
            ANSIColors.GREY_LIGHT
          ),
        ]);
      }
    },
    {
      cacheTimeoutMs: 1000 * 30, // 30 seconds
    }
  );

  // Registering the plugin on a host that cannot load it is not a degraded
  // build but a failed one: SWC aborts with `failed to invoke plugin`. Standing
  // down leaves the app running off the runtime dictionary registry, which the
  // transform would otherwise have emptied.
  const swcPluginSpecifier = getSwcPluginPackageSpecifier(nextVersion);

  if (!isSwcPluginAvailable || !swcPluginSpecifier) {
    return {};
  }

  const dictionariesEntryPath = join(mainDir, 'dictionaries.mjs');

  const dynamicDictionariesEntryPath = join(
    mainDir,
    'dynamic_dictionaries.mjs'
  );

  const unmergedDictionariesEntryPath = join(
    mainDir,
    'unmerged_dictionaries.mjs'
  );

  const fetchDictionariesEntryPath = join(mainDir, 'fetch_dictionaries.mjs');

  const filesListPattern = buildComponentFilesList(intlayerConfig);

  const filesList = [
    ...filesListPattern,
    dictionariesEntryPath, // should add dictionariesEntryPath to replace it by a empty object if import made dynamic
  ];

  const dictionaries = getDictionaries(intlayerConfig);

  const dictionaryModeMap: Record<string, 'static' | 'dynamic' | 'fetch'> = {};

  (Object.values(dictionaries) as Dictionary[]).forEach((dictionary) => {
    dictionaryModeMap[dictionary.key] =
      dictionary.importMode ?? importMode ?? IMPORT_MODE;
  });

  // Dictionaries holding `nest()` references: their static import is re-pointed
  // at the companion module carrying the nest targets.
  const nestingDictionaryKeys = [
    ...getNestedDictionaryGraph(Object.values(dictionaries)).keys(),
  ];

  return {
    experimental: {
      swcPlugins: [
        [
          resolvePluginPath(
            swcPluginSpecifier,
            intlayerConfig,
            isTurbopackEnabled
          ),
          {
            dictionariesDir,
            dictionariesEntryPath,
            unmergedDictionariesEntryPath,
            unmergedDictionariesDir,
            dynamicDictionariesDir,
            dynamicDictionariesEntryPath,
            fetchDictionariesDir,
            fetchDictionariesEntryPath,
            importMode,
            filesList,
            // Compat call sites the plugin cannot bind (`<Trans>`, `ns:` keys,
            // fallback namespaces, `i18n.t`) read the runtime registry, so it
            // is only emptied when no such caller was injected.
            replaceDictionaryEntry: !requiresDictionaryRegistry(
              compatCallers ?? []
            ),
            // When it is kept, only the dictionaries those call sites name.
            registryDictionaryKeys: requiresDictionaryRegistry(
              compatCallers ?? []
            )
              ? readSwcRegistryDictionaryKeys(intlayerConfig)
              : undefined,
            nestingDictionaryKeys,
            dictionaryModeMap,
            // Compat adapters reach the Wasm plugin as descriptors serialised
            // to its wire format; with none injected the option is empty and
            // the plugin runs the base intlayer rewrite alone.
            extraCallers: toSwcExtraCallers(compatCallers ?? []),
            // Rewrites `content.title` → `content.a` to match the compiled
            // dictionaries the `build.minify` pass already renamed.
            fieldRenameMap: fieldRenameMap ?? {},
            logLevel: resolveSwcLogLevel(intlayerConfig),
          },
        ],
      ],
    },
  };
};

/** Next.js command the config is evaluated for. */
export type NextCommand = 'dev' | 'build' | 'start';

type CommandsEvent = {
  isDevCommand: boolean;
  isBuildCommand: boolean;
  isStartCommand: boolean;
};

/**
 * Detects the running Next.js command.
 *
 * An explicit `command` wins: a custom server (`node server.js`) has neither
 * `next dev` in its argv nor a matching npm script, so detection would fail.
 */
export const getCommandsEvent = (command?: NextCommand): CommandsEvent => {
  if (command) {
    return {
      isDevCommand: command === 'dev',
      isBuildCommand: command === 'build',
      isStartCommand: command === 'start',
    };
  }

  const lifecycleEvent = process.env['npm_lifecycle_event'];
  const lifecycleScript = process.env['npm_lifecycle_script'] ?? '';

  const isDevCommand =
    lifecycleEvent === 'dev' ||
    process.argv.some((arg) => arg === 'dev') ||
    /(^|\s)(next\s+)?dev(\s|$)/.test(lifecycleScript);

  const isBuildCommand =
    lifecycleEvent === 'build' ||
    process.argv.some((arg) => arg === 'build') ||
    /(^|\s)(next\s+)?build(\s|$)/.test(lifecycleScript);

  const isStartCommand =
    lifecycleEvent === 'start' ||
    process.argv.some((arg) => arg === 'start') ||
    /(^|\s)(next\s+)?start(\s|$)/.test(lifecycleScript);

  return {
    isDevCommand,
    isBuildCommand,
    isStartCommand,
  };
};

type WebpackParams = Parameters<NextJsWebpackConfig>;

/**
 * Whether the running Next.js command bundles with Turbopack.
 *
 * The Next.js CLI sets `TURBOPACK` before it loads `next.config` (15:
 * `--turbopack`, 16: default or `--turbopack`) and leaves it unset for
 * webpack. Without it (a config loaded outside the CLI), the flags of the
 * command line or of the npm script decide.
 *
 * @param isGteNext16 - Next.js 16 bundles with Turbopack unless `--webpack`.
 */
export const getIsTurbopackEnabledFromCommand = (
  isGteNext16: boolean
): boolean => {
  if (process.env['TURBOPACK']) return true;

  const commandLine = [
    process.env['npm_lifecycle_script'] ?? '',
    ...process.argv,
  ].join(' ');

  return isGteNext16
    ? // Next@16 enables turbopack by default; disable with --webpack
      !commandLine.includes('--webpack')
    : // Next@15 uses --turbopack, Next@14 uses --turbo
      commandLine.includes('--turbo');
};

export type WithIntlayerOptions = GetConfigurationOptions & {
  enableTurbopack?: boolean;
  /**
   * Next.js command the config is built for. Detected from the CLI arguments
   * and npm script by default; set it when running a custom server, e.g.
   * `command: dev ? 'dev' : 'start'`.
   */
  command?: NextCommand;
  /**
   * Callers of compat adapters, so the build binds and purges the dictionaries
   * they read. Those of the installed adapters (`@intlayer/next-intl`,
   * `@intlayer/react-intl`…) are added automatically: only an adapter the
   * project root cannot resolve, or your own wrapper, has to be listed.
   */
  compatCallers?: CallerDescriptor[];

  /**
   * Field-rename tables produced by the purge / minify pipeline, forwarded to
   * the `@intlayer/swc` plugin so it rewrites source accesses to match the
   * renamed dictionaries.
   *
   * @internal Set by {@link withIntlayer}; `withIntlayerSync` on its own runs
   * no dictionary rewrite, so it leaves this unset and no rename is applied.
   */
  fieldRenameMap?: FieldRenameMapByDictionaryKey;

  /**
   * Localizes `Link` (`next/link`) and `useRouter` (`next/navigation`,
   * `next/router`), imported as usual: the application gets them localized
   * at build time. Dependencies keep the native ones. Takes the modules to
   * localize instead, for other navigation libraries.
   *
   * @example
   * ```ts
   * export default withIntlayer(nextConfig, { navigation: true });
   * ```
   */
  navigation?: boolean | readonly NavigationAlias[];
};

/**
 * Next.js helper processes that evaluate `next.config.*` without being the dev
 * server, matched on their entry script.
 *
 * `detached-flush` is the telemetry flusher Next spawns **detached**: it loads
 * the config and outlives the dev server, so if it took the watcher lock it
 * would keep watching after Ctrl-C and leave the next `next dev` unwatched.
 */
const NEXT_HELPER_ENTRY_SCRIPTS = ['detached-flush'];

/**
 * Whether this process is a Next.js helper rather than the dev server itself;
 * the watcher must follow the process the user actually stops.
 */
const getIsNextHelperProcess = (): boolean =>
  process.argv.some((argument) =>
    NEXT_HELPER_ENTRY_SCRIPTS.some((script) => argument.includes(script))
  );

const resolveConfigOptions = (
  configOptions?: WithIntlayerOptions
): WithIntlayerOptions | undefined => {
  // Respect an explicit override from the caller (idempotent on re-entry).
  if (configOptions?.env) return configOptions;

  const { isDevCommand, isBuildCommand, isStartCommand } = getCommandsEvent(
    configOptions?.command
  );

  const env = isDevCommand
    ? 'development'
    : isBuildCommand || isStartCommand
      ? 'production'
      : undefined;

  if (!env) return configOptions;

  return {
    ...configOptions,
    env,
  };
};

/**
 * A Next.js plugin that adds the intlayer configuration to the webpack configuration
 * and sets the environment variables
 *
 * Usage:
 *
 * ```ts
 * // next.config.js
 * export default withIntlayerSync(nextConfig)
 * ```
 */
export const withIntlayerSync = <T extends Partial<NextConfig>>(
  nextConfig: T = {} as T,
  configOptions?: WithIntlayerOptions
): NextConfig & T => {
  if (typeof nextConfig !== 'object') {
    nextConfig = {} as T;
  }

  const resolvedConfigOptions = resolveConfigOptions(configOptions);

  const intlayerConfig = getConfiguration(resolvedConfigOptions);

  const { isBuildCommand, isDevCommand, isStartCommand } = getCommandsEvent(
    configOptions?.command
  );

  // `next start` serves the existing build: the configuration details and
  // compiler state were reported when it was built
  if (isStartCommand) {
    logProxyStatus(intlayerConfig);
  } else {
    logConfigDetails(resolvedConfigOptions);
    logCompilerStatus(intlayerConfig, isDevCommand);

    // The Pages Router built-in `i18n` routes locales without a segment
    if (!nextConfig.i18n) {
      checkLocaleRoutes(intlayerConfig);
    }
  }

  const appLogger = getAppLogger(intlayerConfig);

  const {
    nextVersion,
    isGteNext13,
    isGteNext15,
    isGteNext16,
    isTurbopackStable,
    isSwcPluginSupported,
  } = getNextVersionFlags(intlayerConfig);

  const isTurbopackEnabledFromCommand =
    getIsTurbopackEnabledFromCommand(isGteNext16);

  const isTurbopackEnabled =
    configOptions?.enableTurbopack ?? isTurbopackEnabledFromCommand;

  if (isTurbopackEnabled && typeof nextConfig.webpack !== 'undefined') {
    appLogger(
      'Turbopack is enabled but a custom webpack config is present. It will be ignored.'
    );
  }

  const extractorLoader = getExtractorLoader(
    intlayerConfig,
    isTurbopackEnabled ?? false,
    isDevCommand
  );

  // Watches on both bundlers: Turbopack cannot run a webpack plugin, and on
  // webpack this replaces `IntlayerPlugin`, whose watcher took no ownership
  // lock and so kept rebuilding alongside a parallel `intlayer watch`.
  if (isDevCommand) {
    startContentWatcher(intlayerConfig, {
      label: 'next-intlayer',
      getShouldSkip: getIsNextHelperProcess,
      configOptions: resolvedConfigOptions,
    });
  }

  const dynamicEntryLoader = supportsDynamicEntryLoader(
    nextVersion,
    isTurbopackEnabled ?? false
  )
    ? getDynamicEntryLoader(intlayerConfig, isTurbopackEnabled ?? false)
    : null;

  const navigationLoader = getNavigationLoader(
    intlayerConfig,
    isTurbopackEnabled ?? false,
    configOptions?.navigation
  );

  // One rule per extension: the extraction and navigation loaders share them
  const sourceRules: Record<
    string,
    {
      loaders: { loader: string; options: Record<string, unknown> }[];
      condition?: typeof TURBOPACK_PROJECT_FILES_CONDITION;
    }
  > = {};

  const addSourceLoader = (
    extensions: readonly string[],
    loader: { loader: string; options: Record<string, unknown> }
  ) => {
    for (const extension of extensions) {
      const rule = (sourceRules[`*.${extension}`] ??= {
        loaders: [],
        ...(isGteNext16
          ? { condition: TURBOPACK_PROJECT_FILES_CONDITION }
          : {}),
      });

      rule.loaders.push(loader);
    }
  };

  // Loaders run last to first: listed first, the navigation loader runs after
  // the extraction, which writes the source it reads back to the file
  if (navigationLoader) {
    addSourceLoader(
      isGteNext16
        ? NAVIGATION_LOADER_EXTENSIONS
        : NAVIGATION_LOADER_SAFE_EXTENSIONS,
      {
        loader: navigationLoader.loaderPath,
        options: navigationLoader.options,
      }
    );
  }

  if (extractorLoader) {
    addSourceLoader(
      isGteNext16
        ? EXTRACTOR_LOADER_EXTENSIONS
        : TURBOPACK_ALWAYS_SAFE_EXTENSIONS,
      {
        loader: extractorLoader.loaderPath,
        options: { mode: extractorLoader.mode },
      }
    );
  }

  // Only provide turbo-specific config if user explicitly sets it
  const turboConfig = {
    resolveAlias: getAlias({
      configuration: intlayerConfig,
      formatter: (value: string) => `./${value}`, // prefix by './' to consider the path as relative to the project root. This is necessary for turbopack to work correctly.
    }),

    rules: {
      '*.node': {
        as: '*.node',
        loaders: ['node-loader'],
      },

      // Turbopack serialises loader options to JSON, so the loaders read the
      // Intlayer configuration themselves and only plain values are passed.
      //
      // No `as`: it renames the module, and naming the extension the rule
      // already matches turns `Component.tsx` into `Component.tsx.tsx`, which
      // then fails to resolve. Left out, Turbopack keeps handling the loader
      // output as the TSX/JSX it still is.
      ...sourceRules,

      // Browser bundle only: earlier releases cannot condition a rule on it,
      // and the server bundles must keep the entry points synchronous.
      ...(dynamicEntryLoader
        ? {
            '*.mjs': {
              loaders: [
                {
                  loader: dynamicEntryLoader.loaderPath,
                  options: { runtimePath: dynamicEntryLoader.runtimePath },
                },
              ],
              condition: {
                all: [
                  'browser' as const,
                  { path: dynamicEntryLoader.entryFilter },
                ],
              },
            },
          }
        : {}),
    },
  };

  const serverExternalPackages = [
    'esbuild',
    'module',
    'fs',
    'chokidar',
    'fsevents',
    'recast',
    '@intlayer/engine',
    '@intlayer/webpack',
  ];

  let env: Record<string, string> = {};

  if (isBuildCommand) {
    const dictionaries = getDictionaries(intlayerConfig);

    if (Object.keys(dictionaries).length === 0) {
      appLogger('No dictionaries found. Please check your configuration.', {
        isVerbose: true,
      });
    }

    const unusedNodeTypes = getUnusedNodeTypes(dictionaries);

    if (unusedNodeTypes && unusedNodeTypes.length > 0) {
      appLogger(
        [
          'Filtering out unused logic:',
          unusedNodeTypes
            .filter(
              (key) => !['reactNode', 'solidNode', 'preactNode'].includes(key)
            )
            .map((key) => colorize(key, ANSIColors.BLUE))
            .join(', '),
        ],
        {
          isVerbose: true,
        }
      );
    }

    env = {
      ...env,

      // Tree shacking based on unused node types
      ...formatNodeTypeToEnvVar(unusedNodeTypes),

      // Selects the local `nest()` resolver, which reads the nest targets
      // attached to each dictionary by the optimize transform instead of the
      // registry that transform empties.
      ...formatOptimizedNestingEnvVar(intlayerConfig.build.optimize !== false),

      // Tree shacking the dictionary selector logic
      // (collections / variants)
      ...formatDictionarySelectorEnvVar(getHasDictionarySelector(dictionaries)),

      // Tree shacking based on config
      ...getConfigEnvVars(intlayerConfig),
    };
  }

  // The browser reads the dynamic chunks the server streams through the async
  // entry points only: without them, streaming the chunks is wasted bytes
  if (dynamicEntryLoader) {
    env = { ...env, INTLAYER_DYNAMIC_TRANSFER: 'true' };
  }

  // In development too: the server render streams the live content it read
  // and the browser refreshes the Server Components on change
  env = {
    ...env,
    INTLAYER_LIVE_SYNC: intlayerConfig.liveContent.enabled ? 'true' : 'false',
  };

  const getNewConfig = (): Partial<NextConfig> => {
    let config: Partial<NextConfig> = {
      env,
    };

    if (isGteNext15) {
      config = {
        ...config,
        serverExternalPackages,
      };
    }

    if (isGteNext13 && !isGteNext15) {
      config = {
        ...config,
        experimental: {
          ...(config?.experimental ?? {}),
          serverComponentsExternalPackages: serverExternalPackages,
        },
      };
    }

    if (isTurbopackEnabled) {
      if (isGteNext15 && isTurbopackStable) {
        config = {
          ...config,
          turbopack: turboConfig,
        };
      } else {
        config = {
          ...config,
          experimental: {
            ...(config?.experimental ?? {}),
            // @ts-ignore exist in next@14
            turbo: turboConfig,
          },
        };
      }
    } else {
      config = {
        ...config,
        webpack: (config: WebpackParams['0'], options: WebpackParams[1]) => {
          // If the user has defined their own webpack config, call it
          if (typeof nextConfig.webpack === 'function') {
            config = nextConfig.webpack(config, options);
          }

          // Rspack set external as false by default
          // Overwrite it to allow pushing the desired externals
          if (config.externals === false) {
            config.externals = [];
          }

          // Mark server-only modules as externals (function form handles subpaths)
          const externalExact = new Set([
            'esbuild',
            'module',
            'fs',
            'chokidar',
            'fsevents',
            'recast',
          ]);
          const externalPrefixes = ['@intlayer/engine', '@intlayer/webpack'];
          config.externals.push(
            (
              { request }: { request?: string },
              callback: (err: Error | null, result?: string) => void
            ) => {
              if (
                request &&
                (externalExact.has(request) ||
                  externalPrefixes.some(
                    (prefix) =>
                      request === prefix || request.startsWith(`${prefix}/`)
                  ))
              ) {
                return callback(null, `commonjs ${request}`);
              }
              callback(null);
            }
          );

          // Use `node-loader` for any `.node` files
          config.module.rules.push({
            test: /\.node$/,
            loader: 'node-loader',
          });

          // Points the application's router imports to their localized
          // modules, before `next-swc-loader` compiles them. Loaders run last
          // to first: pushed first, it runs after the extraction, which
          // writes the source it reads back to the file.
          if (navigationLoader) {
            config.module.rules.push({
              test: new RegExp(
                `\\.(${NAVIGATION_LOADER_EXTENSIONS.join('|')})$`
              ),
              exclude: [/node_modules/, navigationLoader.options.outputDir],
              enforce: 'pre',
              use: [
                {
                  loader: navigationLoader.loaderPath,
                  options: navigationLoader.options,
                },
              ],
            });
          }

          // `enforce: 'pre'` puts the extraction ahead of `next-swc-loader`,
          // so the loader reads the original JSX rather than its compiled
          // output. Declaring it here (instead of in a `babel.config.js`)
          // keeps Next.js on SWC, and with it the `@intlayer/swc` optimize
          // pass a Babel config would silently disable.
          if (extractorLoader) {
            config.module.rules.push({
              test: new RegExp(
                `\\.(${EXTRACTOR_LOADER_EXTENSIONS.join('|')})$`
              ),
              exclude: /node_modules/,
              enforce: 'pre',
              use: [
                {
                  loader: extractorLoader.loaderPath,
                  options: { mode: extractorLoader.mode },
                },
              ],
            });
          }

          // Browser bundle only: the server bundles must keep the entry
          // points synchronous.
          if (dynamicEntryLoader && !options.isServer) {
            config.module.rules.push({
              test: dynamicEntryLoader.entryFilter,
              include: [
                intlayerConfig.system.dynamicDictionariesDir,
                intlayerConfig.system.fetchDictionariesDir,
              ],
              use: [
                {
                  loader: dynamicEntryLoader.loaderPath,
                  options: { runtimePath: dynamicEntryLoader.runtimePath },
                },
              ],
            });
            // The entry points await at their top level, supported by every
            // browser Next.js targets: without this, webpack warns for each
            config.output.environment = {
              ...config.output.environment,
              asyncFunction: true,
            };
          }

          // Always alias on the server (node/edge) for stability.
          // On the client, alias only when not using live sync.
          config.resolve.alias = {
            ...config.resolve.alias,
            ...getAlias({
              configuration: intlayerConfig,
              formatter: (value: string) => resolve(value), // get absolute path
            }),
          };

          return config;
        },
      };
    }

    return config;
  };

  const pruneConfig: Partial<NextConfig> = getPruneConfig({
    intlayerConfig,
    isBuildCommand,
    isTurbopackEnabled: isTurbopackEnabled ?? false,
    isGteNext13,
    isSwcPluginSupported,
    nextVersion,
    compatCallers: resolveCompatCallers(
      configOptions?.compatCallers,
      intlayerConfig.system.baseDir
    ),
    fieldRenameMap: configOptions?.fieldRenameMap,
  });

  const intlayerNextConfig: Partial<NextConfig> = defu(
    getNewConfig(),
    pruneConfig
  );

  // Merge the new config with the user's config
  const result = defu(intlayerNextConfig, nextConfig) as NextConfig & T;

  return result;
};

/**
 * A Next.js plugin that adds the intlayer configuration to the webpack configuration
 * and sets the environment variables
 *
 * Usage:
 *
 * ```ts
 * // next.config.js
 * export default withIntlayer(nextConfig)
 * ```
 *
 * > Node withIntlayer is a promise function. Use withIntlayerSync instead if you want to use it synchronously.
 * > Using the promise allows to prepare the intlayer dictionaries before the build starts.
 *
 */
export const withIntlayer = async <T extends NextConfig | Partial<NextConfig>>(
  nextConfig: T | Promise<T> = {} as T,
  configOptions?: WithIntlayerOptions
): Promise<NextConfig & T> => {
  const { isBuildCommand, isDevCommand, isStartCommand } = getCommandsEvent(
    configOptions?.command
  );

  process.env.INTLAYER_IS_DEV_COMMAND = isDevCommand ? 'true' : 'false';

  const resolvedConfigOptions = resolveConfigOptions(configOptions);

  const intlayerConfig = getConfiguration(resolvedConfigOptions);

  const { mode } = intlayerConfig.build;

  // Only call prepareIntlayer during `dev` or `build` (not during `start`)
  // If prod: clean and rebuild once
  // If dev: rebuild only once if it's more than 1 hour since last rebuild
  if (!isStartCommand && (isDevCommand || isBuildCommand || mode === 'auto')) {
    // prepareIntlayer use runOnce to ensure to run only once because will run twice on client and server side otherwise
    await prepareIntlayer(intlayerConfig, {
      clean: isBuildCommand,
      cacheTimeoutMs: isBuildCommand
        ? 1000 * 30 // 30 seconds for build (to ensure to rebuild all dictionaries)
        : 1000 * 60 * 60, // 1 hour for dev (default cache timeout)
      env: isBuildCommand ? 'prod' : 'dev',
    });
  }

  // Remove unused content fields and rename the remaining ones to short
  // aliases, then hand the rename tables to `withIntlayerSync` so the SWC
  // plugin rewrites the matching source accesses. Only meaningful for a
  // production build — the optimize pipeline is off during `next dev`.
  //
  // `isSwcPluginUsable` gates the dictionary rewrite on the plugin actually
  // running: it is the only half that fixes up the source, so minifying without
  // it would leave the code reading field names the dictionaries no longer have.
  const { isSwcPluginSupported, nextVersion } =
    getNextVersionFlags(intlayerConfig);

  const fieldRenameMap = isBuildCommand
    ? await prepareSwcOptimization(intlayerConfig, {
        configOptions: resolvedConfigOptions,
        compatCallers: resolveCompatCallers(
          configOptions?.compatCallers,
          intlayerConfig.system.baseDir
        ),
        isSwcPluginUsable:
          isSwcPluginSupported &&
          getIsSwcPluginAvailable(intlayerConfig, nextVersion),
      })
    : {};

  const nextConfigResolved = await nextConfig;

  return withIntlayerSync(nextConfigResolved, {
    ...resolvedConfigOptions,
    fieldRenameMap,
  });
};
