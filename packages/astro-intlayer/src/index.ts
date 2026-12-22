import type { CallerDescriptor } from '@intlayer/config/callers';
import type { NavigationAlias } from '@intlayer/config/navigationAliases';
import type { AstroIntegration } from 'astro';

export type { IntlayerLocals } from './middleware';
export { getIntlayerLocals } from './requestStorage';
export { useDictionary } from './useDictionary';
export { useIntlayer } from './useIntlayer';
export type { UseLocaleProps, UseLocaleResult } from './useLocale';
export { useLocale } from './useLocale';

/**
 * Package self-reference to the Node-only half of the integration.
 *
 * Kept in a variable so the `import()` below is not statically analyzable:
 * Astro bundles this package into the server build (`ssr.noExternal`), and a
 * literal specifier would make the bundler follow it into `vite-intlayer`,
 * `@intlayer/engine` and the framework compilers — which have no business in
 * the server build, and do not even bundle (`velocityjs`, …). Left alone, the
 * import only runs from `astro.config`, in Node.
 */
const integrationSpecifier = 'astro-intlayer/integration';

const loadIntegration = (): Promise<typeof import('./integration')> =>
  import(/* @vite-ignore */ integrationSpecifier);

/** Options of the {@link intlayer} integration. */
export type IntlayerIntegrationOptions = {
  /**
   * Localizes your links: `<a href="/about">` in a `.astro` file goes to
   * `/fr/about` on a French page, and so does `navigate('/about')` from
   * `astro:transitions/client`. A link to another language names it with
   * `hreflang`. Pass navigation aliases instead of `true` to localize other
   * routers (islands) along with the `<a>` elements.
   *
   * @example
   * ```ts
   * integrations: [intlayer({ navigation: true })]
   * ```
   */
  navigation?: boolean | readonly NavigationAlias[];

  /**
   * Callers of compat adapters, so the build binds and purges the dictionaries
   * they read. Those of the installed adapters (`@intlayer/i18next`,
   * `@intlayer/react-i18next`…) are added automatically: only an adapter the
   * project root cannot resolve, or your own wrapper, has to be listed.
   */
  compatCallers?: CallerDescriptor[];
};

/**
 * Astro integration for Intlayer.
 *
 * It handles:
 * 1. Preparing Intlayer resources (dictionaries) at config setup.
 * 2. Injecting Vite plugins for aliases, locale-based routing (middleware), and build optimizations (prune).
 * 3. Configuring Vite aliases for dictionary access.
 * 4. Registering the `astro-intlayer/middleware`, which resolves the request
 *    locale into `Astro.locals.intlayer` for the `useLocale` / `useIntlayer` /
 *    `useDictionary` hooks of this package.
 * 5. Emitting the prerendered pages at their rewritten (localized) URLs.
 * 6. With `navigation`, localizing the `<a>` links of `.astro` files and
 *    `navigate` from `astro:transitions/client`.
 *
 * The implementation is loaded lazily: this entry is also the one pages import
 * their hooks from, and it must not drag the Node-only tooling into their
 * server bundle.
 *
 * @param options - Integration options, see {@link IntlayerIntegrationOptions}.
 * @returns An Astro integration object.
 *
 * @example
 * ```ts
 * // astro.config.mjs
 * import { defineConfig } from 'astro/config';
 * import { intlayer } from 'astro-intlayer';
 *
 * export default defineConfig({
 *   integrations: [intlayer()],
 * });
 * ```
 */
export const intlayer = (
  options: IntlayerIntegrationOptions = {}
): AstroIntegration =>
  ({
    name: 'astro-intlayer',
    hooks: {
      'astro:config:setup': async (setupOptions) => {
        const { configSetup } = await loadIntegration();

        await configSetup(setupOptions, options);
      },
      'astro:build:done': async (options) => {
        const { buildDone } = await loadIntegration();

        await buildDone(options);
      },
    },
  }) satisfies AstroIntegration;

/**
 * Alias of {@link intlayer}, kept so `astro add astro-intlayer` works.
 *
 * Astro's CLI codemod always writes a default import
 * (`import intlayer from 'astro-intlayer'`) without checking what the package
 * exports, so the integration has to be reachable that way too. The named
 * export stays the documented one.
 */
export default intlayer;
