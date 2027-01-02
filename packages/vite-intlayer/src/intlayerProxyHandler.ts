/**
 * Runtime half of the Intlayer proxy: locale detection, redirects and rewrites.
 *
 * Nothing here may import `@intlayer/config/node`. This module is bundled into
 * production servers (see `intlayerNitroHandler`), and the node configuration
 * loader transpiles `intlayer.config.ts` with `esbuild` at runtime, which makes
 * the built server depend on `esbuild` being resolvable next to it.
 */

import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  createProxyRouting,
  encodePathname,
  isProxyStorageLocaleEnabled,
  normalizeBasePath,
  type ProxyServeAction,
  resolveProxyMode,
  splitBasePath,
} from '@intlayer/core/localization';
import {
  getCookie,
  getLocaleFromStorageServer,
  setLocaleInStorageServer,
} from '@intlayer/core/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Header Nitro's prerenderer sets on every request it issues to the server it
 * is generating pages from. Its value is the route being generated.
 */
const NITRO_PRERENDER_HEADER = 'x-nitro-prerender';

/**
 * Environment flag TanStack Start sets on the build process while it prerenders
 * pages through a Vite preview server. The preview server — and therefore this
 * middleware — runs in that same process, so the flag is readable here.
 */
const TANSTACK_PRERENDER_ENV_VAR = 'TSS_PRERENDERING';

/**
 * Detects a process that only exists to prerender pages: a TanStack Start
 * build (flag set on the build process, which loads the server in-process) or
 * Nitro's own prerenderer (a dedicated build where Nitro defines
 * `import.meta.prerender`).
 *
 * Prerendered pages are served to every visitor, so such a process never lets
 * the stored locale drive a redirect — see {@link isPrerenderRequest} for the
 * per-request counterpart, which also covers a prerenderer hitting a
 * long-lived server.
 */
export const isPrerenderProcess = (): boolean =>
  process.env[TANSTACK_PRERENDER_ENV_VAR] === 'true' ||
  (import.meta as { prerender?: boolean }).prerender === true;

/**
 * Detects requests issued by a prerenderer rather than by a real visitor.
 *
 * Prerendered pages are written to disk and then served to every visitor, so
 * their content must depend on the URL alone. Anything client-specific — a
 * locale cookie, a persisted locale on the response — would either be baked
 * into a static file or make the generated page depend on the machine running
 * the build.
 *
 * @param req - The incoming request.
 * @returns `true` when the request comes from a prerender pass.
 *
 * @example
 * ```ts
 * isPrerenderRequest({ headers: { 'x-nitro-prerender': '/about' } }); // true
 * ```
 */
const isPrerenderRequest = (req: IncomingMessage): boolean =>
  Boolean(req.headers[NITRO_PRERENDER_HEADER]) || isPrerenderProcess();

/**
 * Splits a raw request target (`req.url`) into its pathname and search string.
 *
 * Replaces the deprecated `url.parse`, and unlike `new URL(requestUrl, base)`
 * it never reinterprets the leading `//` of a request target as an authority,
 * so `//example.com/page` stays the pathname it was sent as. The fragment is
 * dropped first — a browser never sends one, but a hand-written request may.
 */
const splitRequestTarget = (
  requestUrl: string
): { pathname: string; search: string } => {
  const hashIndex = requestUrl.indexOf('#');
  const target = hashIndex === -1 ? requestUrl : requestUrl.slice(0, hashIndex);
  const queryIndex = target.indexOf('?');

  return queryIndex === -1
    ? { pathname: target, search: '' }
    : {
        pathname: target.slice(0, queryIndex),
        search: target.slice(queryIndex),
      };
};

/**
 * A Node.js-compatible Connect middleware function.
 * Compatible with Vite dev/preview server, Node.js http, Express, and h3's
 * `fromNodeMiddleware` wrapper for Nitro/TanStack Start production use.
 */
export type NodeMiddleware = (
  req: IncomingMessage,
  res: ServerResponse<IncomingMessage>,
  next: () => void
) => void;

export type IntlayerProxyHandlerOptions = {
  /**
   * The resolved Intlayer configuration driving locale detection and routing.
   */
  configuration: IntlayerConfig;
  /**
   * A function that allows you to ignore specific requests from the intlayer proxy.
   *
   * @param req - The incoming request.
   * @returns A boolean value indicating whether to ignore the request.
   */
  ignore?: (req: IncomingMessage) => boolean | undefined;
  /**
   * Whether a development or preview server is serving the app.
   *
   * It only matters in the proxy's auto mode, where a dev server keeps locale
   * routing URL-driven by ignoring the stored locale as a redirect source.
   *
   * @default false
   */
  isDevServer?: boolean;
};

/** Matches a path ending with a file extension (`/assets/video.mp4`). */
const STATIC_FILE_PATTERN = /\.[a-zA-Z0-9]+$/;

/**
 * Persists the resolved locale onto the outgoing response as a cookie (and
 * header, per `routing.storage`). Only the cookie survives a client redirect,
 * so this is what carries an explicitly-selected locale across a
 * prefix-stripping redirect. Enabled cookie/header targets are resolved by
 * {@link setLocaleInStorageServer} from the config; disabled ones are no-ops.
 */
const persistLocaleOnResponse = (
  res: ServerResponse<IncomingMessage>,
  locale: Locale
) => {
  setLocaleInStorageServer(locale, {
    setCookieStore: (name, value, attributes) => {
      const parts: string[] = [`${name}=${encodeURIComponent(value)}`];
      if (attributes.path) parts.push(`Path=${attributes.path}`);
      if (attributes.domain) parts.push(`Domain=${attributes.domain}`);
      if (typeof attributes.expires === 'number')
        parts.push(`Expires=${new Date(attributes.expires).toUTCString()}`);
      if (attributes.secure) parts.push('Secure');
      if (attributes.httpOnly) parts.push('HttpOnly');
      if (attributes.sameSite) parts.push(`SameSite=${attributes.sameSite}`);

      const cookieString = parts.join('; ');
      const existing = res.getHeader('Set-Cookie');
      const cookies = Array.isArray(existing)
        ? existing.map(String)
        : existing !== undefined
          ? [String(existing)]
          : [];
      cookies.push(cookieString);
      res.setHeader('Set-Cookie', cookies);
    },
    setHeader: (name: string, value: string) => {
      res.setHeader(name, value);
    },
  });
};

/**
 * Identifies the client issuing a request, so redirect-loop tracking is scoped
 * per client: visitors following the same legitimate redirect (`/` → `/fr`)
 * must not share one counter. `undefined` when the request does not tell it.
 */
const getClientKey = (req: IncomingMessage): string | undefined => {
  const forwardedFor = req.headers['x-forwarded-for'];
  const forwardedIp = (
    Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor
  )
    ?.split(',')[0]
    ?.trim();

  return forwardedIp || req.socket?.remoteAddress;
};

const MAX_REDIRECTS = 10;
const REDIRECT_TTL_MS = 2_000;

/**
 * Creates a counter of the redirects each client follows in a row.
 *
 * @returns A function counting a redirect, and returning how many times the
 *   client followed it without a pause of {@link REDIRECT_TTL_MS}.
 */
const createRedirectCounter = () => {
  // Ordered by `lastSeen`, as an entry is inserted again when it is updated
  const redirects = new Map<string, { count: number; lastSeen: number }>();

  return (redirectKey: string): number => {
    const now = Date.now();

    for (const [key, { lastSeen }] of redirects) {
      if (now - lastSeen < REDIRECT_TTL_MS) break;
      redirects.delete(key);
    }

    const count = (redirects.get(redirectKey)?.count ?? 0) + 1;

    redirects.delete(redirectKey);
    redirects.set(redirectKey, { count, lastSeen: now });

    return count;
  };
};

/** Answers a request caught in a redirect loop. */
const sendRedirectLoopError = (
  res: ServerResponse<IncomingMessage>,
  originalUrl: string,
  location: string,
  redirectCount: number
): void => {
  console.error('[REDIRECT LOOP DETECTED!]', {
    originalUrl,
    redirectCount,
    lastRedirectTo: location,
  });
  res.writeHead(500, { 'Content-Type': 'text/plain' });
  res.end(
    `Redirect loop detected: ${redirectCount} redirects from ${originalUrl}`
  );
};

/**
 * Picks the path the framework routes, relative to the base path.
 */
const getServedPath = (
  {
    canonicalPath,
    internalPath,
    prefixStatus,
    isLocalizedPath,
  }: ProxyServeAction,
  pathname: string
): string => {
  // `/fr/a-propos` stays as is: the routers of single-page applications declare
  // their routes with the localized paths.
  if (prefixStatus === 'present' && isLocalizedPath) return pathname;

  // `/about` matches the optional locale segment (`{-$locale}`) without a
  // locale. Served as `/en`, TanStack Start would redirect it in a loop.
  return prefixStatus === 'hidden-default' ? canonicalPath : internalPath;
};

/**
 * Creates the locale-routing middleware from an already-resolved configuration.
 *
 * This is the runtime core shared by every environment - dev server, preview
 * server and the production Nitro server. It deliberately receives the
 * configuration instead of loading it: loading it would pull
 * `@intlayer/config/node` - and therefore `esbuild` - into the server bundle,
 * which then fails to boot wherever `node_modules` is not shipped next to the
 * build output.
 *
 * @param options - The resolved configuration plus optional handler behaviour.
 * @returns A Connect-compatible `(req, res, next) => void` middleware.
 *
 * @see `createIntlayerProxyHandler` for the public, configuration-loading entry point.
 */
export const createProxyHandler = (
  options: IntlayerProxyHandlerOptions
): NodeMiddleware => {
  const { configuration, ignore, isDevServer = false } = options;
  const { internationalization, routing } = configuration;
  const { locales } = internationalization;

  const encodedBasePath = encodePathname(normalizeBasePath(routing.basePath));
  const resolveRoute = createProxyRouting(configuration);
  const countRedirect = createRedirectCounter();

  // In auto mode a dev server ignores the stored locale when resolving which
  // locale a request maps to, so a lingering cookie cannot keep pulling
  // navigation to another locale while developing. Prefix redirects, locale
  // persistence and `Accept-Language` detection are unaffected.
  const canUseStorageLocale = isProxyStorageLocaleEnabled(
    resolveProxyMode(routing.enableProxy),
    isDevServer
  );

  /**
   * Writes a redirect, or an error when the client is caught in a loop.
   */
  const sendRedirect = (
    req: IncomingMessage,
    res: ServerResponse<IncomingMessage>,
    location: string,
    status: 301 | 302,
    persistLocale?: Locale
  ): void => {
    const originalUrl = req.url ?? '/';
    const clientKey = getClientKey(req);

    if (originalUrl === location) {
      sendRedirectLoopError(res, originalUrl, location, 1);
      return;
    }

    if (clientKey) {
      const redirectCount = countRedirect(
        `${clientKey}|${originalUrl} -> ${location}`
      );

      if (redirectCount > MAX_REDIRECTS) {
        sendRedirectLoopError(res, originalUrl, location, redirectCount);
        return;
      }
    }

    // A prerendered response is stored as a static file and replayed to every
    // visitor, so persisting the locale on it would hand the locale of the
    // build machine to everyone hitting that page.
    if (persistLocale && !isPrerenderRequest(req)) {
      persistLocaleOnResponse(res, persistLocale);
    }

    res.writeHead(status, { Location: location });
    res.end();
  };

  return (req, res, next) => {
    const { pathname: requestPathname, search } = splitRequestTarget(
      req.url || '/'
    );
    // The routing works relative to the base path. Rewrites put back the one the
    // request carries: a server mounted behind it never sees it.
    const { basePath: requestBasePath, pathname } = splitBasePath(
      requestPathname || '/',
      encodedBasePath
    );

    if (
      (ignore?.(req) ?? false) ||
      pathname.startsWith('/node_modules') ||
      // /@vite (HMR client), /@fs, /@id, /@tanstack/start-router-manifest
      pathname.startsWith('/@') ||
      // /__vite_ping, /__open-in-editor, /__manifest (React Router)
      pathname.startsWith('/_')
    ) {
      return next();
    }

    // Static files are served from their unprefixed path: a relative link of
    // `/fr/about` asks for `/fr/assets/video.mp4`.
    if (STATIC_FILE_PATTERN.test(pathname)) {
      const [, firstSegment = ''] = pathname.split('/', 2);

      if (locales.includes(firstSegment as Locale)) {
        req.url = `${requestBasePath}${pathname.slice(firstSegment.length + 1)}${search}`;
      }

      return next();
    }

    const action = resolveRoute({
      pathname,
      search,
      getHeader: (name) => {
        const value = req.headers[name];

        return Array.isArray(value) ? value[0] : value;
      },
      // A prerendered page must only depend on its URL
      getStoredLocale: () =>
        canUseStorageLocale && !isPrerenderRequest(req)
          ? getLocaleFromStorageServer({
              getCookie: (name) => getCookie(name, req.headers.cookie),
            })
          : undefined,
    });

    if (action.kind === 'redirect') {
      return sendRedirect(
        req,
        res,
        action.location,
        action.isPermanent ? 301 : 302,
        action.persistLocale
      );
    }

    const servedPath = getServedPath(action, pathname);

    // The root keeps the trailing slash of the request (`/app` or `/app/`):
    // servers redirect one form to the other, which would loop with the proxy.
    const isBareBasePath =
      servedPath === '/' && requestPathname === requestBasePath;
    const servedUrl = `${requestBasePath}${isBareBasePath ? '' : servedPath}${search}`;

    if (req.url !== servedUrl) req.url = servedUrl;

    // Hands the locale to the application, as the Next.js proxy does
    setLocaleInStorageServer(action.locale, {
      setHeader: (name, value) => {
        res.setHeader(name, value);
        req.headers[name] = value;
      },
    });

    return next();
  };
};
