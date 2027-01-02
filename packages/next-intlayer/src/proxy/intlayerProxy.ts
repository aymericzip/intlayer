import { internationalization, log, routing } from '@intlayer/config/built';
import { getAppLogger } from '@intlayer/config/logger';
import {
  createProxyRouting,
  formatProxyEnabledMessage,
  isProxyStorageLocaleEnabled,
  normalizeBasePath,
  resolveProxyMode,
} from '@intlayer/core/localization';
import {
  getLocaleFromStorageServer,
  setLocaleInStorageServer,
} from '@intlayer/core/utils';
import type { Locale } from '@intlayer/types/allLocales';
import {
  type NextFetchEvent,
  type NextRequest,
  NextResponse,
} from 'next/server';

/**
 * Controls whether locale detection occurs during Next.js prefetch requests
 * - true: Detect and apply locale during prefetch
 * - false: Use default locale during prefetch (recommended)
 *
 * This setting affects how Next.js handles locale prefetching:
 *
 * Example scenario:
 * - User's browser language is 'fr'
 * - Current page is /fr/about
 * - Link prefetches /about
 *
 * With `detectLocaleOnPrefetchNoPrefix:true`
 * - Prefetch detects 'fr' locale from browser
 * - Redirects prefetch to /fr/about
 *
 * With `detectLocaleOnPrefetchNoPrefix:false` (default)
 * - Prefetch uses default locale
 * - Redirects prefetch to /en/about (assuming 'en' is default)
 *
 * When to use true:
 * - Your app uses non-localized internal links (e.g. <a href="/about">)
 * - You want consistent locale detection behavior between regular and prefetch requests
 *
 * When to use false (default):
 * - Your app uses locale-prefixed links (e.g. <a href="/fr/about">)
 * - You want to optimize prefetching performance
 * - You want to avoid potential redirect loops
 */
const DEFAULT_DETECT_LOCALE_ON_PREFETCH_NO_PREFIX = false;

/**
 * Base path of the application. Next.js strips it from `nextUrl.pathname`, so
 * rewrite targets have to get it back.
 */
const basePath =
  process.env.INTLAYER_ROUTING_BASE_PATH !== 'false'
    ? normalizeBasePath(routing?.basePath)
    : '';

// Resolved behaviour of the locale-routing proxy. `disabled` turns
// `intlayerProxy` into a pass-through so apps can handle routing themselves.
// The env var backing this is injected at build time so bundlers can tree-shake
// the guarded branches.
const proxyMode = resolveProxyMode(routing?.enableProxy);

// Next.js inlines NODE_ENV into every bundle, edge middleware included, so this
// is both reliable and statically eliminable. `next build` is the only command
// that injects `INTLAYER_ROUTING_ENABLE_PROXY`, meaning a dev server always
// reaches `resolveProxyMode` through the configuration value.
//
// Matched against `development` rather than "not production" on purpose: only
// `next dev` runs a dev server. Any other value (`test`, a custom staging env)
// has no dev server in play and must keep the full production behaviour.
const isDevServer = process.env.NODE_ENV === 'development';

// In auto mode, a dev server keeps locale routing URL-driven: the stored locale
// is not used as a redirect source, so a stale cookie cannot keep pulling every
// navigation to another locale while developing.
const canUseStorageLocale = isProxyStorageLocaleEnabled(proxyMode, isDevServer);

// Announce the proxy the way the Vite plugin does on `configureServer`. Next
// has no server-start hook for middleware, so this runs when the middleware
// module is first evaluated — at the first request `next dev` routes through
// it. Restricted to the dev server on purpose: in production this module is
// re-evaluated on every edge cold start, and the line would be pure noise.
if (isDevServer && proxyMode !== 'disabled') {
  getAppLogger({ log })(formatProxyEnabledMessage(!canUseStorageLocale), {
    level: 'info',
  });
}

const resolveRoute = createProxyRouting({ internationalization, routing });

/**
 * Detects if the request is a prefetch request from Next.js.
 *
 * Next.js prefetch requests are identified by:
 * - purpose: 'prefetch' (standard prefetch header)
 * - next-router-prefetch: '1' (Next.js app-router prefetch)
 *
 * Note: `next-url` and `x-nextjs-data` are intentionally NOT used here.
 * Both are also sent on real client-side navigations (RSC navigation
 * requests and pages-router data requests respectively), so treating them
 * as prefetch would force such navigations to the default locale instead
 * of the user's stored locale.
 *
 * During prefetch, we should ignore cookie-based locale detection
 * to prevent unwanted redirects when users are switching locales.
 *
 * @param request - The incoming Next.js request object.
 * @returns - True if the request is a prefetch request, false otherwise.
 */
const isPrefetchRequest = (request: NextRequest): boolean => {
  const purpose = request.headers.get('purpose');
  const nextRouterPrefetch = request.headers.get('next-router-prefetch');

  return purpose === 'prefetch' || nextRouterPrefetch === '1';
};

/**
 * Proxy that handles the internationalization layer
 *
 * Usage:
 *
 * ```ts
 * // ./src/proxy.ts
 *
 * export { intlayerProxy as proxy } from '@intlayer/next/proxy';
 *
 * // applies this proxy only to files in the app directory
 * export const config = {
 *   matcher: '/((?!api|static|.*\\..*|_next).*)',
 * };
 * ```
 *
 * Main proxy function for handling internationalization.
 *
 * @param request - The incoming Next.js request object.
 * @param event - The Next.js fetch event (optional).
 * @param response - The Next.js response object (optional).
 * @returns - The response to be returned to the client.
 *
 */
export const intlayerProxy = (
  request: NextRequest,
  _event?: NextFetchEvent,
  _response?: NextResponse
): NextResponse => {
  // When the proxy is disabled, pass the request through untouched.
  if (proxyMode === 'disabled') {
    return NextResponse.next();
  }

  const { pathname, search, hostname } = request.nextUrl;

  const action = resolveRoute({
    pathname,
    search,
    // Self-hosted, `nextUrl.hostname` is the hostname the server listens on
    // (`localhost`): the domain the visitor used is in the headers.
    hostname,
    getHeader: (name) => request.headers.get(name),
    getStoredLocale: () => getStoredLocale(request),
    ignoreClientLocale:
      !DEFAULT_DETECT_LOCALE_ON_PREFETCH_NO_PREFIX &&
      isPrefetchRequest(request),
  });

  if (action.kind === 'redirect') {
    const response = NextResponse.redirect(
      new URL(action.location, request.url)
    );

    if (action.persistLocale) {
      persistLocaleOnResponse(response, action.persistLocale);
    }

    return response;
  }

  // The prefix modes serve the routes declared under a `[locale]` segment
  const servedPath =
    action.prefixStatus === 'unused'
      ? action.canonicalPath
      : action.internalPath;

  return serveLocale(
    request,
    `${basePath}${servedPath}${search}`,
    action.locale
  );
};

/**
 * Retrieves the locale from the request cookies if available and valid.
 *
 * Returns `undefined` when the stored locale is not allowed to drive locale
 * resolution (auto mode on a dev server), which makes every caller fall through
 * to `Accept-Language` detection and then the default locale.
 *
 * @param request - The incoming Next.js request object.
 * @returns - The locale found in the cookies, or undefined if not found or invalid.
 */
const getStoredLocale = (request: NextRequest): Locale | undefined => {
  if (!canUseStorageLocale) return undefined;

  return getLocaleFromStorageServer({
    getCookie: (name: string) => request.cookies.get(name)?.value ?? null,
    getHeader: (name: string) => request.headers.get(name) ?? null,
  });
};

/**
 * Serves the request from an internal path, and hands the locale to the
 * application through the request headers.
 *
 * @param request - The incoming Next.js request object.
 * @param internalUrl - The path Next.js routes, base path and query included.
 * @param locale - The locale of the request.
 * @returns - The response to be returned to the client.
 */
const serveLocale = (
  request: NextRequest,
  internalUrl: string,
  locale: Locale
): NextResponse => {
  const requestHeaders = new Headers(request.headers);
  const localeHeaders: [name: string, value: string][] = [];

  setLocaleInStorageServer(locale, {
    setHeader: (name, value) => {
      requestHeaders.set(name, value);
      localeHeaders.push([name, value]);
    },
  });

  const targetUrl = new URL(internalUrl, request.url);
  const options = { request: { headers: requestHeaders } };

  // If the target URL is exactly the current request URL,
  // we just want to `next()` to avoid losing headers on a redundant rewrite.
  const response =
    targetUrl.href === request.nextUrl.href
      ? NextResponse.next(options)
      : NextResponse.rewrite(targetUrl, options);

  for (const [name, value] of localeHeaders) {
    response.headers.set(name, value);
  }

  return response;
};

/**
 * Writes the resolved locale to the outgoing response's storage (cookie and/or
 * header, according to `routing.storage`). Only the cookie survives a client
 * redirect, so this is what carries an explicitly-selected locale across a
 * prefix-stripping redirect. Enabled cookie/header targets are resolved by
 * {@link setLocaleInStorageServer} from the config; disabled ones are no-ops.
 *
 * @param response - The outgoing Next.js response to attach storage to.
 * @param locale - The locale to persist.
 */
const persistLocaleOnResponse = (
  response: NextResponse,
  locale: Locale
): void => {
  setLocaleInStorageServer(locale, {
    setCookieStore: (name, value, attributes) => {
      response.cookies.set(name, value, {
        path: attributes.path,
        domain: attributes.domain,
        expires:
          typeof attributes.expires === 'number'
            ? new Date(attributes.expires)
            : attributes.expires,
        secure: attributes.secure,
        sameSite: attributes.sameSite,
        httpOnly: attributes.httpOnly,
      });
    },
    setHeader: (name, value) => {
      response.headers.set(name, value);
    },
  });
};
