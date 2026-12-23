import {
  type EsbuildPlugin,
  INTLAYER_PLUGIN_MARKER,
  type IntlayerEsbuildPluginOptions,
  intlayerEsbuildPlugin,
} from 'angular-intlayer/esbuild';
import { NGX_TRANSLATE_BUILD_CALLERS } from '../buildCallers';

/** Imports rewritten to the adapter. */
const NGX_TRANSLATE_IMPORT_FILTER = /^@ngx-translate\/core$/;

/** The adapter module every `@ngx-translate/core` import resolves to. */
const ADAPTER_MODULE = '@intlayer/ngx-translate';

/**
 * esbuild plugin for the Angular CLI: sets up angular-intlayer's build
 * integration, with the ngx-translate callers for the dictionary purge, and
 * resolves `@ngx-translate/core` to `@intlayer/ngx-translate`.
 * It carries the Intlayer plugin marker, so the `angular-intlayer` builders
 * use it in place of their own Intlayer plugin.
 *
 * The redirect goes through `build.resolve`, so the adapter takes the same
 * path as any intlayer package, including angular-intlayer's handling of
 * the dev server, which would otherwise externalize it to Vite's
 * pre-bundler.
 *
 * @example
 * ```jsonc
 * // angular.json, with the angular-intlayer builders
 * "builder": "angular-intlayer:application",
 * "options": { "plugins": ["@intlayer/ngx-translate/esbuild"] }
 * ```
 *
 * @example
 * ```ts
 * // esbuild.plugins.ts, with @angular-builders/custom-esbuild
 * import { ngxTranslateEsbuildPlugin } from '@intlayer/ngx-translate/esbuild';
 * export default [ngxTranslateEsbuildPlugin()];
 * ```
 */
export const ngxTranslateEsbuildPlugin = (
  options?: IntlayerEsbuildPluginOptions
): EsbuildPlugin => {
  // The dictionary purge must see the `translate.instant('home.title')` reads.
  const intlayerPlugin = intlayerEsbuildPlugin({
    ...options,
    compatCallers: [
      ...(options?.compatCallers ?? []),
      ...NGX_TRANSLATE_BUILD_CALLERS,
    ],
  });

  return {
    name: 'intlayer-ngx-translate',
    // Lets the builders set the watch mode of the wrapped Intlayer plugin.
    [INTLAYER_PLUGIN_MARKER]: intlayerPlugin[INTLAYER_PLUGIN_MARKER],

    async setup(build) {
      await intlayerPlugin.setup(build);

      build.onResolve({ filter: NGX_TRANSLATE_IMPORT_FILTER }, (args) =>
        build.resolve(ADAPTER_MODULE, {
          kind: args.kind,
          importer: args.importer,
          resolveDir: args.resolveDir,
          pluginData: args.pluginData,
        })
      );
    },
  };
};

/**
 * The `angular-intlayer` builders call the default export with their options,
 * so the Intlayer watcher follows their `watch` option.
 */
export default ngxTranslateEsbuildPlugin;
