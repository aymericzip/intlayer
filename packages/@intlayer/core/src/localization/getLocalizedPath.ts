import { internationalization } from '@intlayer/config/built';
import type { Locale } from '@intlayer/types/allLocales';
import type {
  LocalesValues,
  LocalizedPathname,
  ResolvedDefaultLocale,
} from '@intlayer/types/module_augmentation';
import { joinBasePath, splitBasePath } from './basePath';
import { getCanonicalPath } from './getCanonicalPath';
import { getPathWithoutLocale } from './getPathWithoutLocale';
import {
  getPrefix,
  type RoutingOptions,
  resolveRoutingConfig,
} from './getPrefix';
import { getRewriteRules } from './rewriteMatch';
import { resolveLocalizedPath } from './rewriteUtils';

/**
 * Paths held by {@link localizedPathCache} before it is cleared. Clearing beats
 * evicting entry by entry on bundle size, and refilling is cheap.
 */
const MAX_CACHED_LOCALIZED_PATHS = 1000;

/**
 * Localized paths of calls relying on the project configuration alone, keyed by
 * locale and path. That configuration never changes at runtime, while a single
 * page localizes hundreds of links — navigation, alternates, locale switchers —
 * each costing a URL parse and rewrite-rule matches.
 */
const localizedPathCache = new Map<string, string>();

/** Uncached implementation of {@link getLocalizedPath}. */
const computeLocalizedPath = (
  canonicalPath: string,
  locale: LocalesValues,
  options: RoutingOptions
): string => {
  const { defaultLocale, mode, locales, rewrite, domains, basePath } =
    resolveRoutingConfig(options);

  const rewriteRules = getRewriteRules(rewrite, 'url');

  // Parsed against a dummy origin to split the path from its query and hash.
  // An absolute input parses on its own, and only its path is kept.
  const parsedPath = new URL(canonicalPath, 'http://e.com');

  // A base path carried by the input is kept in front of the locale. None is
  // added to an input without it: routers prepend it to their links themselves.
  const { basePath: carriedBasePath, pathname } = splitBasePath(
    parsedPath.pathname,
    basePath
  );

  const pathWithoutLocale = new URL(
    getPathWithoutLocale(
      `${pathname}${parsedPath.search}${parsedPath.hash}`,
      locales
    ),
    'http://e.com'
  );

  const translatedPathname = resolveLocalizedPath(
    getCanonicalPath(pathWithoutLocale.pathname, undefined, rewriteRules),
    locale as Locale,
    rewriteRules
  ).path;

  if (
    !(
      process.env.INTLAYER_ROUTING_MODE &&
      process.env.INTLAYER_ROUTING_MODE !== 'no-prefix'
    ) &&
    mode === 'no-prefix'
  ) {
    return `${joinBasePath(carriedBasePath, translatedPathname)}${pathWithoutLocale.search}${pathWithoutLocale.hash}`;
  }

  if (
    !(
      process.env.INTLAYER_ROUTING_MODE &&
      process.env.INTLAYER_ROUTING_MODE !== 'search-params'
    ) &&
    mode === 'search-params'
  ) {
    const searchParams = new URLSearchParams(pathWithoutLocale.search);

    searchParams.set('locale', locale.toString());

    const queryParams = searchParams.toString();

    return `${joinBasePath(carriedBasePath, translatedPathname)}${queryParams ? `?${queryParams}` : ''}${pathWithoutLocale.hash}`;
  }

  const { prefix } = getPrefix(locale, {
    defaultLocale,
    mode,
    locales,
    domains,
  });

  let localizedPath = `/${prefix}${translatedPathname}`.replace(/\/+/g, '/');

  if (localizedPath.length > 1 && localizedPath.endsWith('/')) {
    localizedPath = localizedPath.slice(0, -1);
  }

  return `${joinBasePath(carriedBasePath, localizedPath)}${pathWithoutLocale.search}${pathWithoutLocale.hash}`;
};

/**
 * Localizes an application path for a locale: resolves the `routing.rewrite`
 * rules, then applies the locale representation of the routing mode — a path
 * prefix, a `locale` search parameter, or nothing at all.
 *
 * Any query string and hash of the input are preserved.
 *
 * This is the relative half of {@link getLocalizedUrl}, which builds on it to
 * add an origin and cross-domain routing. For a relative input both return the
 * same value; this one never returns an absolute URL — the origin of an
 * absolute input is dropped and only its path is localized.
 *
 * Use `resolveLocalizedPath` instead to apply the rewrite rules alone, without
 * any locale representation.
 *
 * @example
 * ```ts
 * // routing: { mode: 'prefix-no-default', rewrite: { '/about': { fr: '/a-propos' } } }
 * getLocalizedPath('/about', 'fr');       // '/fr/a-propos'
 * getLocalizedPath('/about', 'en');       // '/about'  (default locale, no prefix)
 * getLocalizedPath('/', 'fr');            // '/fr'
 * getLocalizedPath('/contact', 'fr');     // '/fr/contact' (no rewrite rule matches)
 * getLocalizedPath('https://intlayer.org/about', 'fr'); // '/fr/a-propos' (origin dropped)
 *
 * // routing: { domains: { zh: 'intlayer.cn' } } — zh is alone on that hostname
 * getLocalizedPath('/about', 'zh');       // '/about'  (the domain identifies the locale)
 *
 * // routing: { basePath: '/app' } — kept when present, never added
 * getLocalizedPath('/app/about', 'fr');   // '/app/fr/about'
 * getLocalizedPath('/about', 'fr');       // '/fr/about'  (the router adds '/app')
 *
 * // Manual rules, bypassing the configuration
 * getLocalizedPath('/contact', 'fr', {
 *   rewrite: { '/contact': { fr: '/contactez-nous' } },
 * });
 * // '/fr/contactez-nous'
 * ```
 *
 * @param canonicalPath - The internal application path (e.g. `/about`, `/product/123`).
 *   An absolute URL is accepted; only its path, query and hash are kept.
 * @param locale - The target locale. Defaults to the configured default locale.
 * @param options - Routing overrides (`locales`, `defaultLocale`, `mode`, `rewrite`,
 *   `domains`, `basePath`). Each one defaults to the project configuration. `domains` only
 *   suppresses the prefix of a locale served from its own domain — the origin
 *   itself is never emitted.
 * @returns The localized path for the target locale.
 */
export const getLocalizedPath = <
  const CanonicalPath extends string,
  const CurrentLocale extends LocalesValues = ResolvedDefaultLocale,
>(
  canonicalPath: CanonicalPath,
  locale: CurrentLocale = internationalization?.defaultLocale as CurrentLocale,
  options: RoutingOptions = {}
): LocalizedPathname<CanonicalPath, CurrentLocale> => {
  // A routing override bypasses the cache. `currentDomain` is not one: only
  // `getLocalizedUrl` reads it, and it forwards its options here.
  for (const key in options) {
    if (
      key !== 'currentDomain' &&
      options[key as keyof RoutingOptions] !== undefined
    ) {
      return computeLocalizedPath(
        canonicalPath,
        locale,
        options
      ) as LocalizedPathname<CanonicalPath, CurrentLocale>;
    }
  }

  // A locale never contains a space, so the first one ends it.
  const cacheKey = `${locale} ${canonicalPath}`;
  let localizedPath = localizedPathCache.get(cacheKey);

  if (localizedPath === undefined) {
    if (localizedPathCache.size >= MAX_CACHED_LOCALIZED_PATHS) {
      localizedPathCache.clear();
    }

    localizedPath = computeLocalizedPath(canonicalPath, locale, options);
    localizedPathCache.set(cacheKey, localizedPath);
  }

  return localizedPath as LocalizedPathname<CanonicalPath, CurrentLocale>;
};
