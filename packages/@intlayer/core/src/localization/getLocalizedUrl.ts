import { internationalization } from '@intlayer/config/built';
import type {
  LocalesValues,
  LocalizedUrl,
  ResolvedDefaultLocale,
} from '@intlayer/types/module_augmentation';
import { checkIsURLAbsolute } from '../utils/checkIsURLAbsolute';
import { joinBasePath, normalizeBasePath, splitBasePath } from './basePath';
import { getDomainHostname, getDomainOrigin } from './domainUtils';
import { getLocalizedPath } from './getLocalizedPath';
import { type RoutingOptions, resolveRoutingConfig } from './getPrefix';
import { parsePath } from './parsePath';

/**
 * Generate URL by prefixing the given URL with the referenced locale or adding search parameters
 * based on the routing mode. Handles both absolute and relative URLs appropriately.
 *
 * This function gets the locales, default locale, and routing mode from the configuration if not provided.
 *
 * The path itself is localized by {@link getLocalizedPath}; this function only
 * resolves the origin to put in front of it — the one of an absolute input, or
 * the domain mapped to the target locale.
 *
 * Example:
 *
 * ```ts
 *  // prefix-no-default mode
 *  getLocalizedUrl('/about', 'fr', { locales: ['en', 'fr'], defaultLocale: 'en', mode: 'prefix-no-default' });
 *  // Returns '/fr/about' for the French locale
 *  // Returns '/about' for the English locale (default)
 *
 *  // prefix-all mode
 *  getLocalizedUrl('/about', 'en', { locales: ['en', 'fr'], defaultLocale: 'en', mode: 'prefix-all' });
 *  // Returns '/en/about' for the English locale
 *  // Returns '/fr/about' for the French locale
 *
 *  // search-params mode
 *  getLocalizedUrl('/about', 'fr', { locales: ['en', 'fr'], defaultLocale: 'en', mode: 'search-params' });
 *  // Returns '/about?locale=fr' for the French locale
 *
 *  // no-prefix mode
 *  getLocalizedUrl('/about', 'fr', { locales: ['en', 'fr'], defaultLocale: 'en', mode: 'no-prefix' });
 *  // Returns '/about' for any locale
 *
 *  // domain routing
 *  getLocalizedUrl('/about', 'zh', { domains: { zh: 'intlayer.cn' }, currentDomain: 'intlayer.org' });
 *  // Returns 'https://intlayer.cn/about' — the domain identifies the locale, so no prefix
 *
 *  // base path: kept when the URL carries it, left to the router otherwise
 *  getLocalizedUrl('https://example.com/app/about', 'fr', { basePath: '/app' });
 *  // Returns 'https://example.com/app/fr/about'
 * ```
 *
 * @param url - The original URL string to be processed.
 * @param currentLocale - The current locale.
 * @param options - Configuration options
 * @param options.locales - Optional array of supported locales. Defaults to configured locales.
 * @param options.defaultLocale - The default locale. Defaults to configured default locale.
 * @param options.mode - URL routing mode for locale handling. Defaults to configured mode.
 * @param options.currentDomain - Hostname of the page being rendered. Used to decide
 *   whether to emit a relative URL (same domain) or an absolute URL (cross-domain).
 *   Auto-detected from the input URL or `window.location` when omitted.
 * @returns The localized URL for the current locale.
 */
/**
 * The return type is narrowed to a template-literal type when both `url` and
 * `currentLocale` are string literals and the routing mode / defaultLocale are
 * not overridden via `options`.
 *
 * For a locale mapped to a domain by `routing.domains` it narrows to the union
 * of the two URLs this function can return — the absolute one on that domain,
 * and the relative one it returns when the current page already lives there.
 */
export const getLocalizedUrl = <
  const T extends string,
  const L extends LocalesValues = ResolvedDefaultLocale,
>(
  url: T,
  currentLocale: L = internationalization?.defaultLocale as L,
  options: RoutingOptions = {}
): LocalizedUrl<T, L> => {
  const { domains, currentDomain, basePath } = resolveRoutingConfig(options);

  // A relative URL is parsed by `getLocalizedPath`, which caches its result
  const parsedUrl = checkIsURLAbsolute(url) ? new URL(url) : undefined;

  // `mailto:`, `tel:`… hold no path to localize
  if (parsedUrl?.pathname && !parsedUrl.pathname.startsWith('/')) {
    return url as unknown as LocalizedUrl<T, L>;
  }

  // Origin of the locale's domain, when the page is not already on it. The
  // current hostname is the explicit `currentDomain`, else the one of an
  // absolute input, else the one of the browser. When none is known (SSR without
  // `currentDomain`), the URL is absolute: a locale alone on its domain has no
  // prefix, so a relative URL would point to another locale.
  let normalizedDomain: string | undefined;

  if (process.env.INTLAYER_ROUTING_DOMAINS !== 'false') {
    const localeDomain = domains?.[currentLocale as LocalesValues];
    const currentHostname =
      currentDomain ??
      parsedUrl?.hostname ??
      (typeof window !== 'undefined' ? window?.location?.hostname : undefined);

    if (
      localeDomain &&
      (!currentHostname ||
        getDomainHostname(localeDomain) !== getDomainHostname(currentHostname))
    ) {
      normalizedDomain = getDomainOrigin(localeDomain);
    }
  }

  const baseUrl = normalizedDomain
    ? normalizedDomain
    : parsedUrl
      ? `${parsedUrl.protocol}//${parsedUrl.host}`
      : '';

  const localizedPath = getLocalizedPath(
    parsedUrl
      ? `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`
      : url,
    currentLocale,
    options
  );

  // No router prepends the base path to an absolute URL built from a relative
  // path, so it has to carry it already.
  if (
    process.env.INTLAYER_ROUTING_BASE_PATH !== 'false' &&
    normalizedDomain &&
    !parsedUrl &&
    !splitBasePath(parsePath(url).pathname, basePath).basePath
  ) {
    return `${baseUrl}${joinBasePath(normalizeBasePath(basePath), localizedPath)}` as LocalizedUrl<
      T,
      L
    >;
  }

  return `${baseUrl}${localizedPath}` as LocalizedUrl<T, L>;
};
