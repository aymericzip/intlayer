import { resolve } from 'node:path';
import { getConfiguration } from '@intlayer/config/node';
import { getAlias } from '@intlayer/config/utils';
import { getPrefix } from '@intlayer/core/localization';
import {
  addPlugin,
  addServerHandler,
  createResolver,
  defineNuxtModule,
} from '@nuxt/kit';
import type { NuxtModule } from '@nuxt/schema';
import {
  type IntlayerPluginOptions,
  intlayer,
  intlayerProxy,
} from 'vite-intlayer';
import { disableDictionaryPrefetch } from './disableDictionaryPrefetch';

/** Options of the `nuxt-intlayer` module (`intlayer` key of `nuxt.config`). */
export type NuxtIntlayerModuleOptions = {
  /**
   * Compat-adapter callers forwarded to the Vite plugin, so their call sites
   * take part in build optimization. Those of the installed adapters
   * (`@intlayer/nuxtjs-i18n`, `@intlayer/vue-i18n`) are added automatically.
   */
  compatCallers?: IntlayerPluginOptions['compatCallers'];
};

/**
 * Nuxt module that integrates Intlayer into Nuxt applications.
 *
 * It handles:
 * 1. Configuring TypeScript to include Intlayer's generated types.
 * 2. Registering runtime plugins for Vue Intlayer and HTML lang management.
 * 3. Extending Vite configuration with Intlayer and Intlayer Proxy plugins.
 * 4. Extending Nuxt pages to support locale-aware routing based on the configuration.
 *
 * @example
 * ```ts
 * // nuxt.config.ts
 * export default defineNuxtConfig({
 *   modules: ['nuxt-intlayer'],
 * });
 * ```
 */
export const module: NuxtModule<NuxtIntlayerModuleOptions> =
  defineNuxtModule<NuxtIntlayerModuleOptions>({
    meta: {
      name: 'nuxt-intlayer',
      configKey: 'intlayer',
    },
    setup(options, nuxt) {
      const configuration = getConfiguration();

      nuxt.options.typescript =
        nuxt.options.typescript ?? ({} as typeof nuxt.options.typescript);
      nuxt.options.typescript.tsConfig = nuxt.options.typescript.tsConfig || {};
      nuxt.options.typescript.tsConfig.include =
        nuxt.options.typescript.tsConfig.include || [];

      if (
        !nuxt.options.typescript.tsConfig.include.includes(
          '../.intlayer/types/**/*.ts'
        )
      ) {
        nuxt.options.typescript.tsConfig.include.push(
          '../.intlayer/types/**/*.ts'
        );
      }

      /**
       * -------------------------------------------------
       *  RUNTIME PLUGIN REGISTRATION
       * -------------------------------------------------
       * Automatically install `vue-intlayer` on the client
       * so developers don't need to add the plugin manually
       * in every Nuxt project.
       */
      const resolver = createResolver(import.meta.url);

      addPlugin({
        src: resolver.resolve('./runtime/intlayer-plugin'),
        mode: 'all',
      });

      addPlugin({
        src: resolver.resolve('./runtime/html-lang'),
        mode: 'all',
      });

      // Server routes and middleware read the built configuration, as the
      // pages do: unaliased, Nitro would bundle the configuration loader
      const generatedAlias = getAlias({
        configuration,
        formatter: (aliasPath) =>
          resolve(configuration.system.baseDir, aliasPath),
      });
      const hasDatabase = Boolean(configuration.database);

      // Typed without `nitropack`, which the module does not depend on
      const nitroOptions = nuxt.options.nitro as {
        alias?: Record<string, string>;
        externals?: { inline?: (string | RegExp)[] };
      };

      nitroOptions.alias = {
        '@intlayer/config/built': generatedAlias['@intlayer/config/built'],
        // Server routes import the tables from `@intlayer/db`
        ...(hasDatabase ? generatedAlias : {}),
        ...nitroOptions.alias,
      };

      if (hasDatabase) {
        nitroOptions.externals = {
          ...nitroOptions.externals,
          // Loaded by Node, `@intlayer/db` would not see the aliases
          inline: [
            ...(nitroOptions.externals?.inline ?? []),
            '@intlayer/db',
            '@intlayer/entry',
          ],
        };
      }

      // Locale detection, redirects and rewrites of the production server.
      // The dev server runs the Vite proxy plugin registered below.
      if (!nuxt.options.dev) {
        addServerHandler({
          handler: resolver.resolve('./runtime/intlayer-middleware'),
          middleware: true,
        });
      }

      // // Inject the intlayer middleware plugin into Nuxt's Vite config
      nuxt.hook('vite:extendConfig', (viteConfig, { isServer }) => {
        if (isServer) {
          // We only need the middleware on the server side during development
          // viteConfig.plugins can be undefined at this stage
          (viteConfig.plugins ?? []).push(intlayerProxy());
        }

        viteConfig.plugins?.push(
          intlayer({ compatCallers: options.compatCallers })
        );
      });

      // Nuxt prefetches every chunk a page may import, so the content of all
      // the locales. The page preloads the one of its own locale by itself.
      nuxt.hook('build:manifest', (manifest) => {
        disableDictionaryPrefetch(manifest, configuration.system);
      });

      // After setting up aliases, extend Nuxt pages with locale-aware routes
      nuxt.hook('pages:extend', (pages) => {
        const {
          internationalization: { locales, defaultLocale },
          routing: { mode },
        } = configuration;

        // Build a RegExp string with supported locales (e.g. "en|fr|de") to ensure the param only accepts known locales
        const filteredLocales = locales.filter((locale) => {
          const { localePrefix } = getPrefix(locale, {
            mode,
            defaultLocale,
          });
          return localePrefix !== undefined;
        });
        const localeGroupRegex = filteredLocales.map(String).join('|');

        // If no locales remain to prefix (e.g., only default locale and prefixDefault is false) skip extension
        if (!localeGroupRegex) return;

        // Clone the original page list to avoid infinite loops when pushing
        const originalPages = [...pages];

        for (const page of originalPages) {
          // Skip already localised routes (prevent double processing)
          if (page.path.startsWith('/:locale')) continue;

          // Determine the paths we need to add depending on prefixDefault flag
          // We always add the dynamic ":locale" prefixed variant so that `/fr/about` works
          const dynPathPrefix = `/:locale(${localeGroupRegex})`;
          const isIndex = page.path === '/';
          const prefixedPath = isIndex
            ? `${dynPathPrefix}`
            : `${dynPathPrefix}${page.path}`;

          // If prefixDefault is false and this is the default locale, we keep the original
          // route (already in pages) and add the dynamic variant which will match non default
          // locales. When prefixDefault is true, we still keep the original route for SSR
          // convenience (middleware will redirect anyway) but also expose locale variants.

          // Create a shallow copy of the page with the new path
          pages.push({
            ...page,
            path: prefixedPath,
            name: page.name ? `${page.name}___i18n` : undefined,
          });
        }
      });
    },
  });
