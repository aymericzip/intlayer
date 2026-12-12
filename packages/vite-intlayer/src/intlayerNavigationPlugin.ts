import {
  findNavigationAlias,
  getIsApplicationFile,
  getNavigationAliasModuleCode,
  type NavigationAlias,
} from '@intlayer/config/navigationAliases';
import type { Alias, Plugin } from 'vite';

/** Id of the module served in place of an aliased one: `\0` keeps it virtual. */
const NAVIGATION_ALIAS_ID_PREFIX = '\0intlayer-navigation:';

/**
 * `specifier` as `resolve.alias` rewrites it before any plugin resolves it
 * (`$app/navigation` → `…/@sveltejs/kit/src/runtime/app/navigation`), or
 * `undefined` when no alias applies. Same matching as Vite's alias plugin.
 */
export const applyResolveAlias = (
  specifier: string,
  aliasEntries: readonly Alias[]
): string | undefined => {
  const entry = aliasEntries.find(({ find }) =>
    find instanceof RegExp
      ? find.test(specifier)
      : specifier === find || specifier.startsWith(`${find}/`)
  );

  return entry ? specifier.replace(entry.find, entry.replacement) : undefined;
};

/**
 * Serves the application's imports of its router (`@tanstack/react-router`,
 * `$app/navigation`…) from a module re-exporting it with its navigation
 * exports localized, so `<Link to="/about">` goes to `/fr/about` without
 * changing an import.
 *
 * Resolves instead of rewriting the source: the code other plugins read
 * (router code generation, HMR) is the one written, and the types are the
 * router's own.
 *
 * @param aliases - Modules to localize, from the presets (`tanstackRouterNavigation()`).
 */
export const intlayerNavigation = (
  aliases: readonly NavigationAlias[]
): Plugin => {
  /** Aliased modules by the specifier `resolve.alias` turns them into. */
  const aliasesByResolvedSpecifier = new Map<string, NavigationAlias>();

  return {
    name: 'vite-intlayer-navigation-plugin',
    enforce: 'pre',

    // The localized module imports its runtime from the framework package: it
    // must share the instance (and React context) of the one the app renders.
    config: () => ({
      ssr: {
        noExternal: [...new Set(aliases.map((alias) => alias.runtimeModule))],
      },
    }),

    configResolved: (config) => {
      for (const alias of aliases) {
        const resolvedSpecifier = applyResolveAlias(
          alias.module,
          config.resolve.alias
        );

        if (resolvedSpecifier) {
          aliasesByResolvedSpecifier.set(resolvedSpecifier, alias);
        }
      }
    },

    resolveId: {
      // Ahead of the framework plugins resolving the router themselves
      // (vinext serves `next/navigation` per environment)
      order: 'pre',
      handler: (source, importer, options) => {
        // The dependency scan must see the router itself to pre-bundle it
        if ((options as { scan?: boolean } | undefined)?.scan) return null;
        if (!importer || !getIsApplicationFile(importer)) return null;

        const alias =
          findNavigationAlias(aliases, source) ??
          aliasesByResolvedSpecifier.get(source);

        return alias ? `${NAVIGATION_ALIAS_ID_PREFIX}${alias.module}` : null;
      },
    },

    load: (id) => {
      if (!id.startsWith(NAVIGATION_ALIAS_ID_PREFIX)) return null;

      const alias = findNavigationAlias(
        aliases,
        id.slice(NAVIGATION_ALIAS_ID_PREFIX.length)
      );

      return alias ? getNavigationAliasModuleCode(alias) : null;
    },
  };
};
