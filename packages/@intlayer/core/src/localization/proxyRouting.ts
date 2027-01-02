import { ROUTING_MODE } from '@intlayer/config/defaultValues';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import { joinBasePath, normalizeBasePath } from './basePath';
import {
  getDomainHostname,
  getDomainOrigin,
  getRequestHostname,
} from './domainUtils';
import { localeDetector } from './localeDetector';
import { decodePathname, encodePathname } from './pathEncoding';
import {
  findCanonicalPath,
  findLocalizedPath,
  getRewriteRules,
} from './rewriteMatch';
import { getInternalPath } from './rewriteUtils';

/** Configuration the proxy routing is decided from. */
export type ProxyRoutingConfiguration = {
  internationalization?: Partial<
    Pick<IntlayerConfig['internationalization'], 'locales' | 'defaultLocale'>
  >;
  routing?: Partial<IntlayerConfig['routing']>;
};

/** The parts of a request the proxy routing is decided from. */
export type ProxyRoutingRequest = {
  /** Percent-encoded pathname, relative to the base path. */
  pathname: string;
  /** Query string with its leading `?`, or an empty string. */
  search: string;
  /** Reads a request header by its lower-case name. */
  getHeader: (name: string) => string | null | undefined;
  /** Hostname to use when the headers do not tell it. */
  hostname?: string;
  /** Reads the stored locale. Only called when the URL names no locale. */
  getStoredLocale: () => Locale | undefined;
  /**
   * Resolves an unprefixed URL to the default locale in the prefix modes,
   * instead of the stored locale and `Accept-Language`.
   */
  ignoreClientLocale?: boolean;
};

/**
 * How the requested URL relates to the locale prefix:
 * - `present`: it starts with the locale;
 * - `hidden-default`: `prefix-no-default` mode hides the default locale;
 * - `hidden-by-domain`: the domain names the locale;
 * - `unused`: the routing mode has no prefix.
 */
export type ProxyPrefixStatus =
  | 'present'
  | 'hidden-default'
  | 'hidden-by-domain'
  | 'unused';

/** Serve the request, under the locale it resolved to. */
export type ProxyServeAction = {
  kind: 'serve';
  locale: Locale;
  /** Encoded path without locale: `/about` for `/fr/a-propos`. */
  canonicalPath: string;
  /** Encoded canonical path behind its locale: `/fr/about`. */
  internalPath: string;
  prefixStatus: ProxyPrefixStatus;
  /** Whether the requested path is the localized form set by a rewrite rule. */
  isLocalizedPath: boolean;
};

/** Answer with a redirect. */
export type ProxyRedirectAction = {
  kind: 'redirect';
  /**
   * Encoded target, base path and query included. Absolute for the domain of
   * another locale, otherwise a path that always stays on the same origin.
   */
  location: string;
  /**
   * Whether every visitor gets this redirect: a prefixed URL sent to the domain
   * of its locale. The others may depend on a cookie or `Accept-Language`.
   */
  isPermanent: boolean;
  /** Locale to store, as the target URL no longer names it. */
  persistLocale?: Locale;
};

export type ProxyRoutingAction = ProxyServeAction | ProxyRedirectAction;

/** Converts a path for a locale, canonical to localized or the reverse. */
type PathLocalizer = (path: string, locale: Locale) => string;

/**
 * Builds the locale routing shared by the Intlayer proxies.
 *
 * The locale of a request is resolved from, in order:
 * 1. the locale prefix, or `?locale=` in `search-params` mode;
 * 2. the domain, when it belongs to a single locale;
 * 3. a path only one locale owns (`/a-propos`), from the rewrite rules;
 * 4. the stored locale, then `Accept-Language`, then the default locale.
 *
 * It only takes the decision: each integration translates it to its own
 * request and response objects, and picks the path its router expects.
 * Everything derived from the configuration is computed once, here.
 *
 * @example
 * const resolveRoute = createProxyRouting(configuration);
 *
 * resolveRoute({ pathname: '/en/about', search: '', getHeader, getStoredLocale });
 * // { kind: 'redirect', location: '/about', persistLocale: 'en', … }
 */
export const createProxyRouting = ({
  internationalization,
  routing,
}: ProxyRoutingConfiguration): ((
  request: ProxyRoutingRequest
) => ProxyRoutingAction) => {
  const locales = (internationalization?.locales ?? []) as Locale[];
  const defaultLocale = internationalization?.defaultLocale as Locale;
  const supportedLocales = new Set<string>(locales);

  const mode = routing?.mode ?? ROUTING_MODE;
  const basePath = normalizeBasePath(routing?.basePath);

  // The environment variables are injected at build time, so bundlers can drop
  // the branches of the other modes.
  const isSearchParamsMode =
    !(
      process.env.INTLAYER_ROUTING_MODE &&
      process.env.INTLAYER_ROUTING_MODE !== 'search-params'
    ) && mode === 'search-params';
  const isPrefixMode =
    !isSearchParamsMode &&
    !(
      !(
        process.env.INTLAYER_ROUTING_MODE &&
        process.env.INTLAYER_ROUTING_MODE !== 'no-prefix'
      ) && mode === 'no-prefix'
    );
  const isDefaultLocalePrefixed =
    !(
      process.env.INTLAYER_ROUTING_MODE &&
      process.env.INTLAYER_ROUTING_MODE !== 'prefix-all'
    ) && mode === 'prefix-all';

  const rewriteRules =
    process.env.INTLAYER_ROUTING_REWRITE_RULES !== 'false'
      ? getRewriteRules(routing?.rewrite, 'url')
      : undefined;

  /** Hostname and origin of the locales mapped to a domain. */
  const localeDomains = new Map<string, { hostname: string; origin: string }>();

  /** Locale of each domain, `undefined` when several locales share it. */
  const domainLocales = new Map<string, Locale | undefined>();

  if (process.env.INTLAYER_ROUTING_DOMAINS !== 'false') {
    for (const [locale, domain] of Object.entries(routing?.domains ?? {})) {
      if (!domain) continue;

      const hostname = getDomainHostname(domain);

      localeDomains.set(locale, { hostname, origin: getDomainOrigin(domain) });
      domainLocales.set(
        hostname,
        domainLocales.has(hostname) ? undefined : (locale as Locale)
      );
    }
  }

  // The branches are chosen once: reading `process.env` is slow in Node.js, and
  // remains in the bundle for the features in use.
  const getHostname: (request: ProxyRoutingRequest) => string | undefined =
    process.env.INTLAYER_ROUTING_DOMAINS !== 'false' && domainLocales.size > 0
      ? ({ getHeader, hostname }) =>
          getRequestHostname(getHeader, hostname, (candidate) =>
            domainLocales.has(candidate)
          )
      : () => undefined;

  /** Locale a domain belongs to, when it is the only one. */
  const getDomainLocale = (hostname: string | undefined): Locale | undefined =>
    hostname ? domainLocales.get(hostname) : undefined;

  /** Locale in the first segment: `fr` for `/fr/about`, none for `/friends`. */
  const getPathLocale = (path: string): Locale | undefined => {
    const segmentEnd = path.indexOf('/', 1);
    const firstSegment = path.slice(
      1,
      segmentEnd === -1 ? undefined : segmentEnd
    );

    return supportedLocales.has(firstSegment)
      ? (firstSegment as Locale)
      : undefined;
  };

  const toCanonicalPath: PathLocalizer =
    process.env.INTLAYER_ROUTING_REWRITE_RULES !== 'false' && rewriteRules
      ? (path, locale) => findCanonicalPath(path, locale, rewriteRules) ?? path
      : (path) => path;

  const toLocalizedPath: PathLocalizer =
    process.env.INTLAYER_ROUTING_REWRITE_RULES !== 'false' && rewriteRules
      ? (path, locale) => findLocalizedPath(path, locale, rewriteRules) ?? path
      : (path) => path;

  /**
   * Locale a localized path belongs to. `/a-propos` only exists through a
   * French rule, so it names its locale as explicitly as `/fr` does. A rule
   * whose localized path equals the canonical one carries no such signal.
   */
  const getLocalizedPathLocale = (path: string): Locale | undefined =>
    rewriteRules
      ? locales.find((locale) => toCanonicalPath(path, locale) !== path)
      : undefined;

  /** Locale of the visitor: stored, then `Accept-Language`, then default. */
  const getClientLocale = (request: ProxyRoutingRequest): Locale => {
    const locale =
      request.getStoredLocale() ??
      localeDetector(
        {
          'accept-language': request.getHeader('accept-language') ?? undefined,
        },
        locales,
        defaultLocale
      );

    return supportedLocales.has(locale) ? (locale as Locale) : defaultLocale;
  };

  /** Query string, with the `locale` param set in `search-params` mode. */
  const toLocaleSearch = (search: string, locale: Locale): string => {
    if (!isSearchParamsMode) return search;

    const searchParams = new URLSearchParams(search);
    searchParams.set('locale', locale);

    return `?${searchParams.toString()}`;
  };

  /**
   * Builds a path of the same origin. Leading slashes are collapsed: browsers
   * read `//evil.com` as another origin.
   */
  const toPublicPath = (path: string, search: string): string =>
    `${encodePathname(joinBasePath(basePath, path)).replace(/^\/{2,}/, '/')}${search}`;

  /** Resolves the public URL of a path for a locale, domain included. */
  const getLocaleLocation = (
    locale: Locale,
    canonicalPath: string,
    search: string,
    hostname: string | undefined,
    trailingSlash: string
  ): { location: string; isCrossOrigin: boolean; isPrefixed: boolean } => {
    const localeDomain = localeDomains.get(locale);
    const origin =
      localeDomain && localeDomain.hostname !== hostname
        ? localeDomain.origin
        : '';
    const targetHostname = origin ? localeDomain?.hostname : hostname;
    const domainLocale = getDomainLocale(targetHostname);

    // A domain of its own names the locale, and hides the prefix. On the domain
    // of another locale, an unprefixed URL would resolve to that locale.
    const isPrefixed = isPrefixMode
      ? domainLocale
        ? domainLocale !== locale
        : isDefaultLocalePrefixed || locale !== defaultLocale
      : // Cookies do not follow the visitor to a shared domain, so the prefix
        // carries the locale there, and is stripped on arrival.
        Boolean(origin) && !isSearchParamsMode && domainLocale !== locale;

    const localizedPath = toLocalizedPath(canonicalPath, locale);
    const path =
      localizedPath === '/'
        ? localizedPath
        : `${localizedPath}${trailingSlash}`;

    return {
      location: `${origin}${toPublicPath(isPrefixed ? getInternalPath(path, locale) : path, toLocaleSearch(search, locale))}`,
      isCrossOrigin: Boolean(origin),
      isPrefixed,
    };
  };

  return (request) => {
    const { pathname, search } = request;
    const requestPath = decodePathname(pathname || '/');
    // The rewrite rules have no trailing slash. The one of the request is put
    // back, as frameworks can require it (`trailingSlash: true`), except on a
    // locale root: `/fr/` would be redirected back and forth with the proxy.
    const trailingSlash =
      requestPath.length > 1 && requestPath.endsWith('/') ? '/' : '';
    const path = trailingSlash ? requestPath.slice(0, -1) : requestPath;
    const hostname = getHostname(request);
    const domainLocale = getDomainLocale(hostname);
    const pathLocale = getPathLocale(path);

    /** Keeps the pathname as the browser encoded it when nothing changed. */
    const toServedPath = (servedPath: string): string =>
      servedPath === requestPath ? pathname || '/' : encodePathname(servedPath);

    const withTrailingSlash = (servedPath: string): string =>
      trailingSlash && servedPath !== '/' ? `${servedPath}/` : servedPath;

    const getPrefixStatus = (locale: Locale): ProxyPrefixStatus => {
      if (!isPrefixMode) return 'unused';
      if (pathLocale) return 'present';

      return !isDefaultLocalePrefixed && locale === defaultLocale
        ? 'hidden-default'
        : 'hidden-by-domain';
    };

    const serve = (
      locale: Locale,
      canonicalPath: string,
      requestedPath: string
    ): ProxyServeAction => ({
      kind: 'serve',
      locale,
      canonicalPath: toServedPath(withTrailingSlash(canonicalPath)),
      internalPath: toServedPath(
        getInternalPath(withTrailingSlash(canonicalPath), locale)
      ),
      prefixStatus: getPrefixStatus(locale),
      isLocalizedPath: canonicalPath !== requestedPath,
    });

    if (pathLocale) {
      const requestedPath = path.slice(pathLocale.length + 1) || '/';
      const canonicalPath = toCanonicalPath(requestedPath, pathLocale);
      const localeDomain = localeDomains.get(pathLocale);

      const isOnAnotherDomain =
        localeDomain !== undefined && localeDomain.hostname !== hostname;
      // `/fr/about` while the French URL is `/fr/a-propos`
      const isMissingLocalizedPath =
        canonicalPath === requestedPath &&
        toLocalizedPath(canonicalPath, pathLocale) !== requestedPath;
      // `/en/about`, unless the domain belongs to another locale
      const isDefaultLocalePrefixUseless =
        !isDefaultLocalePrefixed &&
        pathLocale === defaultLocale &&
        (domainLocale === undefined || domainLocale === pathLocale);

      if (
        isPrefixMode &&
        !isOnAnotherDomain &&
        !isMissingLocalizedPath &&
        !isDefaultLocalePrefixUseless
      ) {
        return serve(pathLocale, canonicalPath, requestedPath);
      }

      const { location, isCrossOrigin, isPrefixed } = getLocaleLocation(
        pathLocale,
        canonicalPath,
        search,
        hostname,
        trailingSlash
      );

      return {
        kind: 'redirect',
        location,
        isPermanent: isCrossOrigin,
        // Without the prefix, the follow-up request could resolve another locale
        persistLocale: isCrossOrigin || isPrefixed ? undefined : pathLocale,
      };
    }

    if (isSearchParamsMode) {
      const searchLocale = new URLSearchParams(search).get('locale');

      if (searchLocale && supportedLocales.has(searchLocale)) {
        const locale = searchLocale as Locale;

        return serve(locale, toCanonicalPath(path, locale), path);
      }
    }

    const urlLocale = domainLocale ?? getLocalizedPathLocale(path);

    const locale =
      urlLocale ??
      (isPrefixMode && request.ignoreClientLocale
        ? defaultLocale
        : getClientLocale(request));

    if (isSearchParamsMode) {
      return {
        kind: 'redirect',
        location: toPublicPath(requestPath, toLocaleSearch(search, locale)),
        isPermanent: false,
      };
    }

    const canonicalPath = toCanonicalPath(path, locale);

    if (
      isPrefixMode &&
      !domainLocale &&
      (isDefaultLocalePrefixed || locale !== defaultLocale)
    ) {
      const { location } = getLocaleLocation(
        locale,
        canonicalPath,
        search,
        hostname,
        trailingSlash
      );

      return { kind: 'redirect', location, isPermanent: false };
    }

    return serve(locale, canonicalPath, path);
  };
};
