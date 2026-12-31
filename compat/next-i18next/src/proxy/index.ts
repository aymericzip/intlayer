import type { NormalizedConfig } from 'next-i18next';
import type {
  createMiddleware as UpstreamCreateMiddleware,
  createProxy as UpstreamCreateProxy,
} from 'next-i18next/proxy';
import { type NextRequest, NextResponse } from 'next/server';
import {
  isUnderPrefix,
  normalizeConfig,
  stripPrefix,
  toBasePathPrefix,
} from '../config';
import {
  findSupportedMatch,
  matchLanguage,
  parseAcceptLanguage,
} from '../languageDetector';
import {
  toInternalPath,
  toLocalizedPath,
  validatePathnames,
} from '../pathnames';

export type {
  CookieOptions,
  I18nConfig,
  NormalizedConfig,
  Pathnames,
  ResourceLoader,
} from 'next-i18next/proxy';
export { defineConfig, normalizeConfig } from '../config';

/** A first segment shaped like a language tag (`en`, `en-GB`, `zh-Hant-TW`). */
const LANGUAGE_TAG = /^[a-z]{2,3}((-[a-z]{4})?-([a-z]{2}|\d{3}))?$/i;

/** Extensions of the static files the proxy never localizes. */
const STATIC_EXTENSIONS = new Set([
  'avif',
  'css',
  'eot',
  'gif',
  'ico',
  'jpeg',
  'jpg',
  'js',
  'map',
  'png',
  'svg',
  'ttf',
  'webmanifest',
  'webp',
  'woff',
  'woff2',
]);

/** Marks a request the proxy already rewrote, so it is not handled twice. */
const REWRITTEN_HEADER = 'x-i18next-rewritten';

/** Locale found in the first path segment, and whether it is written exactly. */
type LocaleInPath = { language: string; isExact: boolean };

/** What the proxy answers to a request; paths exclude `basePath`. */
type Route = {
  /** Language forwarded to Server Components. */
  language: string;
  /** Language to remember in the cookie. */
  cookieLanguage?: string;
} & ({ action: 'next' } | { action: 'redirect' | 'rewrite'; path: string });

/** The parts of a request its route depends on. */
type RouteInput = {
  /** Requested path without `basePath`, empty for `basePath` itself. */
  path: string;
  /** Language of the visitor, from the cookie or `Accept-Language`. */
  preferredLanguage: string;
  /** Language of the page the visitor comes from, if it is localized. */
  getRefererLanguage: () => string | undefined;
};

const isStaticFile = (pathname: string): boolean =>
  pathname === '/robots.txt' ||
  (pathname.includes('.') &&
    STATIC_EXTENSIONS.has(pathname.slice(pathname.lastIndexOf('.') + 1)));

/** `path` without its first segment, empty when nothing is left. */
const dropFirstSegment = (path: string): string => path.replace(/^\/[^/]+/, '');

/**
 * The locale in the first path segment. A supported code is served as-is; a
 * language tag resolving to a supported code (`en-gb` → `en`) is not exact,
 * so the caller can move it. Anything else (`/it-jobs`) is a route.
 */
const findLocaleInPath = (
  path: string,
  { supportedLngs, nonExplicitSupportedLngs }: NormalizedConfig
): LocaleInPath | undefined => {
  const segment = path.split('/')[1]?.toLowerCase();
  if (!segment) return undefined;

  const isSupported = supportedLngs.some(
    (supported) => supported.toLowerCase() === segment
  );
  if (!isSupported && !LANGUAGE_TAG.test(segment)) return undefined;

  const language = findSupportedMatch(
    segment,
    supportedLngs,
    nonExplicitSupportedLngs
  );
  return language ? { language, isExact: isSupported } : undefined;
};

/** Chooses how to answer a request, from `localeInPath` and `pathnames`. */
const resolveRoute = (
  { path, preferredLanguage, getRefererLanguage }: RouteInput,
  config: NormalizedConfig
): Route => {
  if (!config.localeInPath) {
    return { action: 'next', language: preferredLanguage };
  }

  const isInternal = config.localeInPath === 'internal';
  const isDefaultHidden = config.hideDefaultLocale && !isInternal;
  const pathnames = isInternal ? undefined : config.pathnames;
  const localeInPath = findLocaleInPath(path, config);

  /** The public path of `route`, whichever side of `pathnames` it is on. */
  const toPublicPath = (route: string, language: string): string =>
    toLocalizedPath(
      toInternalPath(route, language, pathnames) ?? route,
      language,
      pathnames
    );

  if (!localeInPath) {
    if (!isInternal && !isDefaultHidden) {
      return {
        action: 'redirect',
        path: `/${preferredLanguage}${toPublicPath(path, preferredLanguage)}`,
        language: preferredLanguage,
        cookieLanguage: preferredLanguage,
      };
    }

    const language = isInternal ? preferredLanguage : config.fallbackLng;
    const internalPath = toInternalPath(path, language, pathnames);
    const publicPath = toLocalizedPath(path, language, pathnames);

    // The internal name of a translated route is not a public URL.
    if (!internalPath && publicPath !== path) {
      return { action: 'redirect', path: publicPath, language };
    }
    return {
      action: 'rewrite',
      path: `/${language}${internalPath || path}`,
      language,
      cookieLanguage: language,
    };
  }

  const { language, isExact } = localeInPath;
  const route = dropFirstSegment(path) || '/';

  if (isDefaultHidden && language === config.fallbackLng) {
    return {
      action: 'redirect',
      path: toPublicPath(route, language),
      language,
      cookieLanguage: language,
    };
  }
  if (!isExact) {
    return {
      action: isInternal ? 'rewrite' : 'redirect',
      path: `/${language}${dropFirstSegment(path)}`,
      language,
    };
  }

  const internalPath = toInternalPath(route, language, pathnames);
  const publicPath = toLocalizedPath(route, language, pathnames);

  if (internalPath === undefined && publicPath !== route) {
    return { action: 'redirect', path: `/${language}${publicPath}`, language };
  }

  // A navigation from a localized page keeps the cookie on that language.
  const cookieLanguage = getRefererLanguage();

  return internalPath === undefined || internalPath === route
    ? { action: 'next', language, cookieLanguage }
    : {
        action: 'rewrite',
        path: `/${language}${internalPath}`,
        language,
        cookieLanguage,
      };
};

/** Path of the `Referer` header, `undefined` when missing or invalid. */
const getRefererPath = (request: NextRequest): string | undefined => {
  try {
    return new URL(request.headers.get('referer') ?? '').pathname;
  } catch {
    return undefined;
  }
};

/** Builds the response of a route. */
const createResponse = (
  request: NextRequest,
  route: Route,
  basePath: string,
  headerName: string
): NextResponse => {
  const headers = new Headers(request.headers);
  headers.set(headerName, route.language);

  if (route.action === 'next') {
    return NextResponse.next({ request: { headers } });
  }

  const url = request.nextUrl.clone();
  url.pathname = `${basePath}${route.path}`;

  if (route.action === 'redirect') return NextResponse.redirect(url);

  headers.set(REWRITTEN_HEADER, '1');
  return NextResponse.rewrite(url, { request: { headers } });
};

/**
 * Next.js proxy (`proxy.ts`, or `middleware.ts` before Next.js 16) that
 * detects the language from the cookie, then `Accept-Language`, and routes
 * the request according to `localeInPath`: redirects to the localized URL,
 * rewrites internal / hidden-default-locale paths, translates `pathnames`,
 * and forwards the language to Server Components through `headerName`.
 *
 * @example
 * ```ts
 * // proxy.ts
 * import { createProxy } from 'next-i18next/proxy';
 * import i18nConfig from './i18n.config';
 *
 * export const proxy = createProxy(i18nConfig);
 * ```
 */
export const createProxy: typeof UpstreamCreateProxy = (userConfig) => {
  const config = normalizeConfig(userConfig);
  const { cookieName, supportedLngs, nonExplicitSupportedLngs } = config;
  const basePath = toBasePathPrefix(config.basePath);

  if (config.localeInPath === true && config.pathnames) {
    validatePathnames(config.pathnames);
  }

  /** Requests outside of `basePath`, for assets, or already rewritten. */
  const isIgnored = ({ nextUrl: { pathname }, headers }: NextRequest) =>
    (basePath && !isUnderPrefix(pathname, basePath)) ||
    config.ignoredPaths.some((ignored) => pathname.startsWith(ignored)) ||
    isStaticFile(pathname) ||
    headers.has(REWRITTEN_HEADER);

  return (request) => {
    if (isIgnored(request)) return NextResponse.next();

    const storedLanguage = request.cookies.get(cookieName)?.value;
    const acceptedLanguages = parseAcceptLanguage(
      request.headers.get('Accept-Language')
    );
    const route = resolveRoute(
      {
        path: request.nextUrl.pathname.slice(basePath.length),
        preferredLanguage: matchLanguage(
          storedLanguage
            ? [storedLanguage, ...acceptedLanguages]
            : acceptedLanguages,
          supportedLngs,
          config.fallbackLng,
          nonExplicitSupportedLngs
        ),
        getRefererLanguage: () => {
          const refererPath = getRefererPath(request);
          if (!refererPath) return undefined;

          const path = stripPrefix(refererPath, request.nextUrl.basePath);
          // Pages outside of `basePath` belong to another app.
          if (basePath && !isUnderPrefix(path, basePath)) return undefined;

          return findLocaleInPath(path.slice(basePath.length), config)
            ?.language;
        },
      },
      config
    );
    const response = createResponse(
      request,
      route,
      basePath,
      config.headerName
    );
    const { cookieLanguage } = route;

    if (
      config.persistCookie &&
      cookieLanguage &&
      cookieLanguage !== storedLanguage
    ) {
      response.cookies.set(cookieName, cookieLanguage, {
        path: '/',
        maxAge: config.cookieMaxAge,
        sameSite: 'lax',
        ...config.cookieOptions,
      });
    }

    return response;
  };
};

/** Alias of {@link createProxy} for `middleware.ts` (before Next.js 16). */
export const createMiddleware: typeof UpstreamCreateMiddleware = createProxy;
