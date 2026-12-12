import { internationalization } from '@intlayer/config/built';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { checkIsURLAbsolute } from '../utils/checkIsURLAbsolute';
import { getDomainHostname } from './domainUtils';
import { getLocalizedUrl } from './getLocalizedUrl';
import { type RoutingOptions, resolveRoutingConfig } from './getPrefix';

/**
 * Object form of a router destination, as accepted by the main routers:
 * `pathname` (Next.js `UrlObject`, React Router `To`, Solid) or `path`
 * (Vue Router). Every other field is kept untouched.
 */
export type HrefObject = {
  pathname?: string | null;
  path?: string;
  search?: unknown;
  query?: unknown;
};

/** A router destination: a URL string, or its object form. */
export type Href = string | HrefObject;

/**
 * What {@link localizeHref} returns for a destination of type `T`: a string
 * for a string — its localized value is no longer the input literal — and the
 * same shape for an object form or a missing destination.
 */
export type LocalizedHref<T> = T extends string ? string : T;

/**
 * Static files served at a fixed path, whatever the locale. `.js` is left out
 * on purpose: it ends route slugs such as `/blog/next.js`.
 */
const STATIC_FILE_PATTERN =
  /\.(?:avif|css|csv|gif|ico|jpe?g|json|mp3|mp4|ogg|pdf|png|svg|txt|vtt|wav|webm|webmanifest|webp|woff2?|xml|zip)$/i;

/** Whether `href` points to a static file (`/logo.png`, `/sitemap.xml`). */
export const isStaticFile = (href: string): boolean => {
  const pathEnd = href.search(/[?#]/);

  return STATIC_FILE_PATTERN.test(
    pathEnd === -1 ? href : href.slice(0, pathEnd)
  );
};

/**
 * Whether an absolute URL points to the application itself — the current
 * hostname or one of the `routing.domains` — rather than to another site.
 */
const isApplicationUrl = (url: string, options: RoutingOptions): boolean => {
  if (!/^https?:\/\//i.test(url)) return false;

  const { domains, currentDomain } = resolveRoutingConfig(options);
  const hostname = getDomainHostname(url);

  const currentHostname =
    currentDomain ??
    (typeof window !== 'undefined' ? window?.location?.hostname : undefined);

  if (currentHostname && getDomainHostname(currentHostname) === hostname) {
    return true;
  }

  return Object.values(domains ?? {}).some(
    (domain) =>
      typeof domain === 'string' && getDomainHostname(domain) === hostname
  );
};

const localizeHrefString = (
  href: string,
  locale: LocalesValues,
  options: RoutingOptions
): string => {
  // Protocol-relative URLs (`//cdn.example.com/x`) always leave the application
  if (href === '' || href.startsWith('//')) return href;

  if (checkIsURLAbsolute(href)) {
    // `mailto:`, `tel:` and other sites are kept as is
    if (!isApplicationUrl(href, options)) return href;
  } else if (!href.startsWith('/')) {
    // Relative destinations (`.`, `..`, `about`, `?query`, `#hash`) resolve
    // against the current route
    return href;
  }

  if (isStaticFile(href)) return href;

  return getLocalizedUrl(href, locale, options);
};

/**
 * Merges the query string of a localized path (the `locale` parameter of the
 * `search-params` mode) into the query field of an object destination.
 */
const mergeSearch = (
  href: HrefObject,
  searchParams: URLSearchParams
): Pick<HrefObject, 'search' | 'query'> => {
  const entries = Object.fromEntries(searchParams);

  if (typeof href.query === 'object' && href.query !== null) {
    return { query: { ...href.query, ...entries } };
  }

  if (typeof href.search === 'object' && href.search !== null) {
    return { search: { ...href.search, ...entries } };
  }

  const mergedSearch = new URLSearchParams(
    typeof href.search === 'string' ? href.search : ''
  );

  for (const [key, value] of searchParams) mergedSearch.set(key, value);

  return { search: `?${mergedSearch.toString()}` };
};

const localizeHrefObject = <T extends HrefObject>(
  href: T,
  locale: LocalesValues,
  options: RoutingOptions
): T => {
  const pathKey =
    typeof href.pathname === 'string'
      ? 'pathname'
      : typeof href.path === 'string'
        ? 'path'
        : undefined;

  if (!pathKey) return href;

  const path = href[pathKey] as string;
  const localizedPath = localizeHrefString(path, locale, options);

  if (localizedPath === path) return href;

  const parsedPath = new URL(localizedPath, 'http://e.com');
  const origin = checkIsURLAbsolute(localizedPath) ? parsedPath.origin : '';

  return {
    ...href,
    [pathKey]: `${origin}${parsedPath.pathname}`,
    ...(parsedPath.search
      ? mergeSearch(href, parsedPath.searchParams)
      : undefined),
  } as T;
};

/**
 * Localizes a router destination for a locale, so that a link or a navigation
 * lands on the page in that locale.
 *
 * Unlike {@link getLocalizedUrl}, it is safe to call on any destination a link
 * may receive. Only application paths are localized; the others are returned
 * unchanged:
 * - relative destinations (`.`, `..`, `./x`, `about`, `?query`, `#hash`)
 * - other sites, protocol-relative URLs and other schemes (`mailto:`, `tel:`)
 * - static files (`/logo.png`, `/sitemap.xml`)
 *
 * A path that already carries a locale is re-localized, never prefixed twice.
 * The object form (`{ pathname }`, `{ path }`) keeps its shape; the `locale`
 * parameter of the `search-params` mode is merged into its `query` or `search`.
 *
 * @example
 * ```ts
 * // routing: { mode: 'prefix-no-default' }, default locale 'en'
 * localizeHref('/about', 'fr');                  // '/fr/about'
 * localizeHref('/fr/about', 'en');               // '/about'
 * localizeHref('#faq', 'fr');                    // '#faq'
 * localizeHref('https://github.com', 'fr');      // 'https://github.com'
 * localizeHref({ pathname: '/about' }, 'fr');    // { pathname: '/fr/about' }
 * ```
 *
 * @param href - The destination, as given to the router.
 * @param locale - The target locale. Defaults to the configured default locale.
 * @param options - Routing overrides, as for {@link getLocalizedUrl}.
 * @returns The localized destination, in the shape it was given.
 */
export const localizeHref = <T extends Href | null | undefined>(
  href: T,
  locale: LocalesValues = internationalization?.defaultLocale as LocalesValues,
  options: RoutingOptions = {}
): LocalizedHref<T> => {
  if (typeof href === 'string') {
    return localizeHrefString(href, locale, options) as LocalizedHref<T>;
  }

  if (typeof href === 'object' && href !== null) {
    return localizeHrefObject(href, locale, options) as LocalizedHref<T>;
  }

  return href as LocalizedHref<T>;
};
