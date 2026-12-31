import { resolve } from 'node:path';
import { createPruneContext } from '@intlayer/babel';
import type { CallerDescriptor } from '@intlayer/config/callers';
import { BLUE } from '@intlayer/config/colors';
import {
  formatDictionarySelectorEnvVar,
  formatNodeTypeToEnvVar,
  formatOptimizedNestingEnvVar,
  getConfigEnvVars,
} from '@intlayer/config/envVars';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import type { NavigationAlias } from '@intlayer/config/navigationAliases';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import {
  getAlias,
  getHasDictionarySelector,
  getUnusedNodeTypesAsync,
  resolveCompatCallers,
} from '@intlayer/config/utils';
import { resolveProxyMode } from '@intlayer/core/localization';
import { checkLocaleRoutes } from '@intlayer/engine/localeRoutes';
import { logConfigDetails } from '@intlayer/engine/logConfigDetails';
import { startContentWatcher } from '@intlayer/engine/utils';
import { getDictionaries } from '@intlayer/entry';
import type { PluginOption } from 'vite';
import type { PreloadedRead } from './dictionaryChunks';
import { intlayerAwaitEntry } from './intlayerAwaitEntryPlugin';
import { intlayerAwaitPreloads } from './intlayerAwaitPreloadsPlugin';
import { intlayerChunk } from './intlayerChunkPlugin';
import { intlayerCompiledUsage } from './intlayerCompiledUsagePlugin';
import { intlayerCompiler } from './IntlayerCompilerPlugin';
import { intlayerDictionaryHmr } from './intlayerDictionaryHmrPlugin';
import { intlayerHtmlPreload } from './intlayerHtmlPreloadPlugin';
import {
  type BuildRevisions,
  intlayerLiveEntry,
  intlayerLiveStartup,
} from './intlayerLiveStartupPlugin';
import { intlayerMinify } from './intlayerMinifyPlugin';
import { intlayerNavigation } from './intlayerNavigationPlugin';
import { intlayerOptimize } from './intlayerOptimizePlugin';
import { intlayerPreload } from './intlayerPreloadPlugin';
import { intlayerPreloadReads } from './intlayerPreloadReadsPlugin';
import {
  type IntlayerProxyPluginOptions,
  intlayerProxy,
} from './intlayerProxyPlugin';
import { intlayerPrune } from './intlayerPrunePlugin';
import { intlayerSsrChunkPreload } from './intlayerSsrChunkPreloadPlugin';

/**
 * Packages that must go through Vite's transform pipeline instead of being
 * loaded natively by Node.
 *
 * `intlayer` and every `@intlayer/*` package resolve `@intlayer/entry`
 * through a Vite alias pointing at the generated `.intlayer` entry. A package
 * loaded natively by Node never sees that alias: it resolves the published stub
 * instead, whose CJS `require` of the generated dictionaries is cached for the
 * lifetime of the process — so content edits stop reaching the running server.
 */
export const INTLAYER_NO_EXTERNAL_PATTERN = /(^@intlayer\/|intlayer$)/;

/**
 * Extended options accepted by the intlayer Vite plugin.
 *
 * Extends {@link GetConfigurationOptions} with the options of the bundled
 * plugins.
 */
export type IntlayerPluginOptions = GetConfigurationOptions & {
  /**
   * Callers of compat adapters, so the build binds and purges the dictionaries
   * they read. Those of the installed adapters (`@intlayer/react-i18next`,
   * `@intlayer/vue-i18n`…) are added automatically: only an adapter the
   * project root cannot resolve, or your own wrapper, has to be listed.
   */
  compatCallers?: CallerDescriptor[];

  /**
   * Options forwarded to the bundled locale-routing proxy (`intlayerProxy`).
   *
   * Since Intlayer v9 the proxy is plugged directly into the main `intlayer()`
   * plugin (controlled by `routing.enableProxy`, unset by default, which
   * selects auto mode). These routing options let you tune that bundled proxy
   * without registering it separately — e.g. ignore API routes from locale
   * routing.
   *
   * @example
   * ```ts
   * intlayer({ proxy: { ignore: (req) => req.url?.startsWith('/api') } })
   * ```
   */
  proxy?: Pick<IntlayerProxyPluginOptions, 'ignore'>;

  /**
   * Localizes the links and navigation functions of your router, imported as
   * usual (`import { Link } from '@tanstack/react-router'`): the application
   * gets them localized at build time. Dependencies keep the native ones.
   *
   * @example
   * ```ts
   * import { intlayer } from 'vite-intlayer';
   * import { tanstackRouterNavigation } from 'vite-intlayer/navigation';
   *
   * intlayer({ navigation: tanstackRouterNavigation({ prefix: '{-$locale}' }) })
   * ```
   */
  navigation?: readonly NavigationAlias[];
};

/**
 * Vite plugin that integrates Intlayer into the Vite build process.
 *
 * It handles:
 * 1. Preparing Intlayer resources (dictionaries) before build.
 * 2. Configuring Vite aliases for dictionary access.
 * 3. Setting up dev-server watchers for content changes.
 * 4. Applying build optimizations (tree-shaking dictionaries).
 *
 * @param configOptions - Optional configuration to override default Intlayer settings.
 * @returns A Vite plugin option.
 *
 * @example
 * ```ts
 * import { intlayer } from 'vite-intlayer';
 *
 * export default defineConfig({
 *   plugins: [intlayer()],
 * });
 *
 * ```
 */
export const intlayer = (
  configOptions?: IntlayerPluginOptions
): PluginOption => {
  const {
    compatCallers: customCompatCallers,
    proxy,
    navigation,
    ...getConfigOptions
  } = configOptions ?? {};
  const intlayerConfig = getConfiguration(getConfigOptions);
  const compatCallers = resolveCompatCallers(
    customCompatCallers,
    intlayerConfig.system.baseDir
  );
  logConfigDetails(getConfigOptions);
  const appLogger = getAppLogger(intlayerConfig);

  const alias = getAlias({
    configuration: intlayerConfig,
    formatter: (value: string) => resolve(value),
  });

  const aliasPackages = Object.keys(alias);

  const plugins: PluginOption[] = [
    {
      name: 'vite-intlayer-plugin',

      apply: (_config, env) => {
        // Don't apply intlayer plugin during `preview` command
        const isPreviewCommand =
          env.command === 'serve' && env.mode === 'production';

        // But if Live Content is enabled, ensure the data are fresh
        const isLiveSyncEnabled = intlayerConfig.liveContent.enabled;

        return !isPreviewCommand || isLiveSyncEnabled;
      },

      config: async (_config, env) => {
        const { mode } = intlayerConfig.build;

        const isDevCommand =
          env.command === 'serve' && env.mode === 'development';
        const isBuildCommand = env.command === 'build';

        // Only call prepareIntlayer during `dev` or `build` (not during `preview`)
        // If prod: clean and rebuild once
        // If dev: rebuild only once if it's more than 1 hour since last rebuild
        if (isDevCommand || isBuildCommand || mode === 'auto') {
          // Lazily load the heavy build pipeline (`@intlayer/engine/build`) only
          // when a rebuild is actually required, keeping the Vite config phase
          // lightweight (e.g. during `preview`).
          const { prepareIntlayer } = await import('@intlayer/engine/build');

          // prepareIntlayer use runOnce to ensure to run only once because will run twice on client and server side otherwise
          await prepareIntlayer(intlayerConfig, {
            clean: isBuildCommand,
            cacheTimeoutMs: isBuildCommand
              ? 1000 * 30 // 30 seconds for build (to ensure to rebuild all dictionaries)
              : 1000 * 60 * 60, // 1 hour for dev (default cache timeout)
            env: isBuildCommand ? 'prod' : 'dev',
          });
        }

        // Warns about routes not fitting `routing.mode`
        if (isDevCommand || isBuildCommand) {
          checkLocaleRoutes(intlayerConfig, { navigation });
        }

        let define: Record<string, string> = {
          // Preset an env var to avoid 'process is not defined' error
          // Needed for some libraries that does not add process.env
          'process.env.INTLAYER': '"true"',
        };

        if (isBuildCommand) {
          const dictionaries = getDictionaries(intlayerConfig);

          // Mirrors the optimize plugin's own `apply` condition: the local
          // `nest()` resolver may only be selected when that transform runs,
          // since it is the transform that injects the nest attachment.
          const isOptimizeEnabled = intlayerConfig.build.optimize !== false;

          if (Object.keys(dictionaries).length === 0) {
            appLogger(
              'No dictionaries found. Please check your configuration.',
              {
                isVerbose: true,
              }
            );
          }

          const unusedNodeTypes = await getUnusedNodeTypesAsync(
            dictionaries,
            intlayerConfig
          );

          if (unusedNodeTypes.length > 0) {
            appLogger(
              [
                'Filtering out unused logic:',
                unusedNodeTypes
                  .filter(
                    (key) =>
                      !['reactNode', 'solidNode', 'preactNode'].includes(key)
                  )
                  .map((key) => colorize(key, BLUE))
                  .join(', '),
              ],
              {
                isVerbose: true,
              }
            );
          }

          define = {
            ...define,

            // Tree shacking env var based on config
            ...formatNodeTypeToEnvVar(
              unusedNodeTypes,
              (key) => `process.env.${key}`,
              (value) => `"${value}"`
            ),

            // Selects the local `nest()` resolver, which reads the nest
            // targets attached to each dictionary by the optimize transform
            // instead of the registry that transform empties.
            ...formatOptimizedNestingEnvVar(
              isOptimizeEnabled,
              (key) => `process.env.${key}`,
              (value) => `"${value}"`
            ),

            // Tree shacking env var for the dictionary selector logic
            // (collections / variants)
            ...formatDictionarySelectorEnvVar(
              getHasDictionarySelector(dictionaries),
              (key) => `process.env.${key}`,
              (value) => `"${value}"`
            ),

            // Tree shacking env var based on config
            ...getConfigEnvVars(
              intlayerConfig,
              (key) => `process.env.${key}`,
              (value) => `"${value}"` // Wrap by "" to ensure env var set properly
            ),
          };
        }

        // mergeConfig handles both array and record alias formats,
        // and correctly appends to optimizeDeps.exclude / ssr.noExternal
        return {
          define,
          resolve: {
            alias,
          },
          optimizeDeps: {
            // Exclude alias entry points since they're local files, not npm packages
            exclude: aliasPackages,
          },
          ssr: {
            // Ensure intlayer packages are bundled so aliases are applied
            noExternal: [INTLAYER_NO_EXTERNAL_PATTERN],
          },
        };
      },

      configureServer: (server) => {
        if (server.config.mode === 'development') {
          // Takes the content watcher lock first, so a parallel
          // `intlayer watch` (or the VS Code extension) does not rebuild the
          // same dictionaries alongside this dev server.
          startContentWatcher(intlayerConfig, {
            label: 'vite-intlayer',
            configOptions: getConfigOptions,
          });
        }
      },
    },
  ];

  // Navigation aliases: localized links and navigation, native imports kept
  if (navigation && navigation.length > 0) {
    plugins.push(intlayerNavigation(navigation));
  }

  // Shared mutable state: the optimize plugin writes field-usage data during
  // buildStart; the prune and minify plugins read it during transform.
  const pruneContext = createPruneContext();

  // Babel transform: rewrites useIntlayer/getIntlayer calls and injects
  // JSON / dynamic-mjs imports.  Also runs the usage analyser in buildStart.
  plugins.push(intlayerOptimize(intlayerConfig, pruneContext, compatCallers));

  // Prune: removes unused content fields from dictionary JSON files.
  // Runs with enforce:'pre' so it intercepts raw JSON before Vite's
  // built-in JSON → ESM conversion.
  plugins.push(intlayerPrune(intlayerConfig, pruneContext));

  // Minify: compacts dictionary JSON files (parse + re-stringify).
  // Registered after prune so it receives already-pruned output when both options are active.
  plugins.push(intlayerMinify(intlayerConfig, pruneContext));

  // Chunk: regroups the per-dictionary chunks that `importMode: 'dynamic'`
  // emits, so each code-split boundary loads its content in one request.
  plugins.push(intlayerChunk(intlayerConfig));

  // Live entry: loads the dictionaries changed since the build from
  // `intlayer live`, instead of rendering their outdated chunk first.
  // Before the preload, which calls the loaders this plugin wraps.
  const liveBuildRevisions: BuildRevisions = {};
  plugins.push(intlayerLiveEntry(intlayerConfig, liveBuildRevisions));

  // Preload: makes each dynamic entry point start its locale's dictionary load
  // while it evaluates, so the content travels with the chunk that needs it
  // instead of being requested once that chunk renders.
  const preloadedDictionaryKeys = new Set<string>();
  plugins.push(intlayerPreload(intlayerConfig, preloadedDictionaryKeys));

  // Preload reads: same for the collections and variants Svelte, Lit,
  // vanilla and Solid modules read with a selector known at build time.
  const eagerDynamicImports = new Map<string, Set<string>>();
  const preloadedReads = new Map<string, readonly PreloadedRead[]>();
  plugins.push(intlayerPreloadReads(intlayerConfig, preloadedReads));

  // Await preloads: makes the application's `import()`s resolve once the
  // dictionaries their target started loading are in place, so a lazily loaded
  // route renders its text at once instead of suspending on it.
  plugins.push(
    intlayerAwaitPreloads(
      intlayerConfig,
      preloadedDictionaryKeys,
      preloadedReads
    )
  );

  // Await entry: an application whose binding cannot hydrate without its content
  // (Svelte, Lit, vanilla, Solid) mounts once its startup dictionaries are in memory.
  plugins.push(intlayerAwaitEntry(intlayerConfig));

  // HTML preload: starts the startup dictionary chunks from index.html, in
  // parallel with the entry JS, instead of once that JS has evaluated.
  plugins.push(
    intlayerHtmlPreload(
      intlayerConfig,
      preloadedDictionaryKeys,
      preloadedReads,
      eagerDynamicImports
    )
  );

  // Live startup: reads from index.html what changed since the build. After the
  // HTML preload, so its script comes first in the page.
  plugins.push(
    intlayerLiveStartup(intlayerConfig, liveBuildRevisions, eagerDynamicImports)
  );

  // SSR chunk preload: lets the server render announce the browser chunks of
  // the dynamic dictionaries a page reads, so hydration does not wait on them.
  plugins.push(intlayerSsrChunkPreload(intlayerConfig));

  // Dictionary HMR: a content edit hot-updates only the modules reading the
  // changed dictionary, instead of every module importing an Intlayer package.
  plugins.push(intlayerDictionaryHmr(intlayerConfig));

  // Compiler: extracts content declared inline in components into dictionaries.
  // Bundled directly into the main plugin so users no longer need to register
  // `intlayerCompiler()` separately. Only added when the compiler is enabled.
  // Registering `intlayerCompiler()` manually as well is safe — the compiler
  // deduplicates itself.
  if (intlayerConfig.compiler?.enabled) {
    plugins.push(intlayerCompiler({ configOptions: getConfigOptions }));

    // Reads the calls the compiler injected in memory, so its dictionaries
    // can be purged and minified. Must follow the compiler.
    plugins.push(
      intlayerCompiledUsage(intlayerConfig, pruneContext, compatCallers)
    );
  }

  // Proxy: locale-routing middleware (detection / redirect / rewrite) for dev,
  // preview, and production SSR. Bundled directly into the main plugin and
  // controlled by the `routing.enableProxy` option, which is unset by default
  // and therefore resolves to auto mode. Only an explicit `false` skips
  // registration — a plain truthiness check would wrongly drop the proxy for
  // every project that never set the option.
  // Registering `intlayerProxy()` manually as well is safe — the proxy
  // deduplicates itself.
  if (resolveProxyMode(intlayerConfig.routing.enableProxy) !== 'disabled') {
    plugins.push(intlayerProxy({ ...proxy, configOptions: getConfigOptions }));
  }

  return plugins;
};
