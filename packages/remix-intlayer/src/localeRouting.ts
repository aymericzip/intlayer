import {
  createProxyRouting,
  encodePathname,
  isProxyStorageLocaleEnabled,
  normalizeBasePath,
  resolveProxyMode,
  splitBasePath,
} from '@intlayer/core/localization';
import { getCookie, getLocaleFromStorageServer } from '@intlayer/core/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * The part of an incoming request the locale routing is decided from.
 */
export type LocaleRoutingRequest = {
  url: URL;
  headers: Headers;
};

/**
 * What the locale routing decided for a request.
 *
 * - `pass` — leave the request untouched (proxy disabled, ignored path).
 * - `rewrite` — keep serving the request, but from `path` (locale prefix
 *   stripped, rewrite rule resolved to its canonical path). `locale` is the
 *   locale the request resolved to, absent for a static asset.
 * - `redirect` — answer with a redirect to `location`. `persistLocale` asks
 *   for the locale to be stored on the response so the follow-up request
 *   resolves the same locale.
 */
export type LocaleRoutingAction =
  | { kind: 'pass' }
  | { kind: 'rewrite'; path: string; locale?: Locale }
  | {
      kind: 'redirect';
      location: string;
      status: 301 | 302;
      persistLocale?: Locale;
    };

export type LocaleRoutingOptions = {
  /**
   * Whether a development server is serving the app. In `enableProxy: auto`
   * mode, a development server ignores the stored locale (cookie / header)
   * when deciding where a request goes, so a stale cookie cannot keep pulling
   * every navigation to another locale while developing.
   *
   * @default process.env.NODE_ENV === 'development'
   */
  isDevServer?: boolean;
  /**
   * Requests to leave untouched, in addition to static assets.
   */
  ignore?: (request: LocaleRoutingRequest) => boolean;
};

export type LocaleRoutingConfiguration = Pick<
  IntlayerConfig,
  'internationalization' | 'routing'
>;

/** Matches a pathname ending with a file extension (`/logo.svg`). */
const STATIC_ASSET_PATTERN = /\.[a-zA-Z0-9]+$/;

const PASS: LocaleRoutingAction = { kind: 'pass' };

/**
 * Builds the locale-routing resolver of a Remix application.
 *
 * Decides, for each request, whether to serve it as is, serve it from another
 * internal path, or redirect it — mirroring the Intlayer proxies of
 * `next-intlayer` and `vite-intlayer`. Unlike them, an internal rewrite hands
 * the router the path *without* its locale prefix: the Remix router has no
 * trailing-slash normalisation to work around, and this lets an application
 * declare each route once (`/about`) whatever the routing mode, the locale
 * being read from the request context instead of a route param.
 *
 * @param configuration - The `internationalization` and `routing` configuration.
 * @param options - Runtime options.
 * @returns A pure function deciding the routing of a request.
 *
 * @example
 * ```ts
 * const resolveLocaleRouting = createLocaleRouting(configuration);
 *
 * resolveLocaleRouting({ url: new URL('http://host/fr/about'), headers });
 * // { kind: 'rewrite', path: '/about', locale: 'fr' }
 * ```
 */
export const createLocaleRouting = (
  configuration: LocaleRoutingConfiguration,
  options: LocaleRoutingOptions = {}
): ((request: LocaleRoutingRequest) => LocaleRoutingAction) => {
  const { isDevServer = process.env.NODE_ENV === 'development', ignore } =
    options;
  const { locales } = configuration.internationalization;
  const { basePath, enableProxy } = configuration.routing ?? {};

  const proxyMode = resolveProxyMode(enableProxy);
  const canUseStorageLocale = isProxyStorageLocaleEnabled(
    proxyMode,
    isDevServer
  );
  const encodedBasePath = encodePathname(normalizeBasePath(basePath));
  const resolveRoute = createProxyRouting(configuration);

  return (request): LocaleRoutingAction => {
    if (proxyMode === 'disabled' || ignore?.(request)) return PASS;

    const { url, headers } = request;
    const { basePath: requestBasePath, pathname } = splitBasePath(
      url.pathname,
      encodedBasePath
    );

    // Outside of the application
    if (requestBasePath !== encodedBasePath) return PASS;

    // Static assets are served from their unprefixed path, untouched otherwise.
    if (STATIC_ASSET_PATTERN.test(pathname)) {
      const [, firstSegment = ''] = pathname.split('/', 2);

      return locales.includes(firstSegment as Locale)
        ? {
            kind: 'rewrite',
            path: `${encodedBasePath}${pathname.slice(firstSegment.length + 1)}${url.search}`,
          }
        : PASS;
    }

    const action = resolveRoute({
      pathname,
      search: url.search,
      hostname: url.hostname,
      getHeader: (name) => headers.get(name),
      getStoredLocale: () =>
        canUseStorageLocale
          ? getLocaleFromStorageServer({
              getCookie: (name) =>
                getCookie(name, headers.get('cookie') ?? undefined),
              getHeader: (name) => headers.get(name),
            })
          : undefined,
    });

    if (action.kind === 'serve') {
      return {
        kind: 'rewrite',
        path: `${encodedBasePath}${action.canonicalPath}${url.search}`,
        locale: action.locale,
      };
    }

    // Served in place, so a configuration mismatch can never loop
    if (action.location === `${url.pathname}${url.search}`) return PASS;

    return {
      kind: 'redirect',
      location: action.location,
      status: action.isPermanent ? 301 : 302,
      ...(action.persistLocale && { persistLocale: action.persistLocale }),
    };
  };
};
