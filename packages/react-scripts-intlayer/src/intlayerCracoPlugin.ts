import { join } from 'node:path';
import type {
  CracoConfig,
  CracoConfigOverride,
  CracoPlugin,
  WebpackConfigOverride,
} from '@craco/types';
import {
  getNavigationAliasesDir,
  type NavigationAlias,
} from '@intlayer/config/navigationAliases';
import { getConfiguration } from '@intlayer/config/node';
import { getAlias } from '@intlayer/config/utils';
import { IntlayerPlugin } from '@intlayer/webpack';
import { defu } from 'defu';

/**
 * The webpack `Configuration` type exactly as CRACO hands it to us.
 *
 * Deliberately derived from `@craco/types` rather than imported from `webpack`:
 * the webpack copy CRACO resolves and the one this package resolves are two
 * distinct type identities whenever their versions differ, which makes any
 * conversion between them a compile error. Reusing CRACO's own type keeps a
 * single identity, and — being an indexed access on an imported type — it stays
 * nameable in the emitted declarations, avoiding TS2742.
 */
type CracoWebpackConfig = WebpackConfigOverride['webpackConfig'];

// Get Intlayer configuration
const intlayerConfig = getConfiguration();

const alias = getAlias({
  configuration: intlayerConfig,
  formatter: (value: string) => join(process.cwd(), value),
});

/** Options of the Intlayer CRACO plugin (`plugins: [{ plugin, options }]`). */
export type IntlayerCracoPluginOptions = {
  /**
   * Localizes your router's links and navigation functions without changing
   * imports: `<Link to="/about">` goes to `/fr/about`.
   *
   * @example
   * ```js
   * options: { navigation: reactRouterNavigation() }
   * ```
   */
  navigation?: readonly NavigationAlias[];
};

/** Structural view of CRA's `ModuleScopePlugin`, limited to what is used here. */
type ModuleScopePluginLike = { allowedPaths: string[] };

/**
 * Narrows an entry of `resolve.plugins` to CRA's `ModuleScopePlugin`, which
 * refuses the imports of `src/` files resolving outside of `src/`.
 */
const isModuleScopePlugin = (
  plugin: unknown
): plugin is ModuleScopePluginLike =>
  typeof plugin === 'object' &&
  plugin !== null &&
  plugin.constructor?.name === 'ModuleScopePlugin' &&
  Array.isArray((plugin as Partial<ModuleScopePluginLike>).allowedPaths);

/**
 * Override the final CRA Webpack config.
 */
export const overrideWebpackConfig = ({
  webpackConfig,
  pluginOptions,
}: WebpackConfigOverride): CracoWebpackConfig => {
  const { navigation = [] }: IntlayerCracoPluginOptions = pluginOptions ?? {};

  // The localized router modules are generated outside of `src/`
  if (navigation.length > 0) {
    const navigationAliasesDir = getNavigationAliasesDir(
      intlayerConfig.system.mainDir
    );

    for (const plugin of webpackConfig.resolve?.plugins ?? []) {
      if (isModuleScopePlugin(plugin)) {
        plugin.allowedPaths.push(navigationAliasesDir);
      }
    }
  }

  // 1) Remove `module`, `fs`, `path`, `vm` from externals.
  if (
    webpackConfig.externals &&
    typeof webpackConfig.externals === 'object' &&
    !Array.isArray(webpackConfig.externals)
  ) {
    webpackConfig.externals = {
      ...(webpackConfig.externals as Record<string, unknown>),
      esbuild: 'esbuild',
    };
  }

  // 2) Properly push node-loader rule
  webpackConfig.module?.rules?.push({
    test: /\.node$/,
    use: 'node-loader',
  });

  return webpackConfig;
};

/**
 * Override the CRACO config itself to set up aliases, fallbacks, and plugins.
 */
export const overrideCracoConfig = ({
  cracoConfig,
  pluginOptions,
}: CracoConfigOverride): CracoConfig => {
  const { navigation }: IntlayerCracoPluginOptions = pluginOptions ?? {};

  return defu(
    {
      webpack: {
        plugins: {
          // defu overwrites arrays by default, so we manually preserve existing plugins
          add: [
            ...(cracoConfig.webpack?.plugins?.add ?? []),
            new IntlayerPlugin(intlayerConfig, { navigation }),
          ],
        },
        // Automatically merges deeply with existing aliases
        alias,
      },
    },
    cracoConfig
  ) as CracoConfig;
};

/**
 * A CRACO plugin that adds the Intlayer configuration to the webpack configuration
 * and sets the environment variables.
 */
export const intlayerCracoPlugin: CracoPlugin = {
  overrideCracoConfig,
  overrideWebpackConfig,
};
