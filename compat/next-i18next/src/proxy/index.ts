import type { NormalizedConfig } from 'next-i18next';
import type {
  createMiddleware as UpstreamCreateMiddleware,
  createProxy as UpstreamCreateProxy,
} from 'next-i18next/proxy';
import { type NextRequest, NextResponse } from 'next/server';
import { normalizeConfig, toBasePathPrefix } from '../config';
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

/** A BCP 47 tag shaped first segment (`en`, `en-GB`, `zh-Hant-TW`). */
const LANGUAGE_TAG =
  /^[a-z]{2,3}(?:-[a-z]{4}-(?:[a-z]{2}|\d{3})|-(?:[a-z]{2}|\d{3}))?$/i;

/** Static files the proxy never localizes. */
const STATIC_FILE =
  /\.(ico|png|jpg|jpeg|svg|gif|webp|avif|webmanifest|css|js|map|woff2?|ttf|eot)$/;

/** Marks a request the proxy already rewrote, so it is not handled twice. */
const REWRITTEN_HEADER = 'x-i18next-rewritten';

/** Locale found in the first path segment, and whether it is written exactly. */
type LocaleInPath = { lng: string; exact: boolean };

/**
 * The locale in the first path segment. An exact supported code is served
 * as-is; a language-tag segment resolving to a supported code (`en-gb` →
 * `en`) is returned with `exact: false` so the caller can move it. Anything
 * else (`/it-jobs`) is a route, not a locale.
 */
const findLocaleInPath = (
  pathname: string,
  supportedLanguages: readonly string[],
  nonExplicitSupportedLngs: boolean
): LocaleInPath | undefined => {
  const segment = pathname.match(/^\/([^/]+)/)?.[1];
  if (!segment) return undefined;

  const exact = supportedLanguages.find(
    (language) => language.toLowerCase() === segment.toLowerCase()
  );
  if (exact) return { lng: exact, exact: true };
  if (!LANGUAGE_TAG.test(segment)) return undefined;

  const language = findSupportedMatch(
    segment,
    supportedLanguages,
    nonExplicitSupportedLngs
  );
  return language ? { lng: language, exact: false } : undefined;
};

/** Writes the language cookie unless it already holds `language`. */
const persistLanguage = (
  config: NormalizedConfig,
  request: NextRequest,
  response: NextResponse,
  language: string
): void => {
  if (!config.persistCookie) return;
  if (request.cookies.get(config.cookieName)?.value === language) return;

  response.cookies.set(config.cookieName, language, {
    path: '/',
    maxAge: config.cookieMaxAge,
    sameSite: 'lax',
    ...config.cookieOptions,
  });
};

/** `pathname` without its first segment, `/` when nothing is left. */
const stripFirstSegment = (pathname: string): string =>
  pathname.replace(/^\/[^/]+/, '') || '/';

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
  const nonExplicit = config.nonExplicitSupportedLngs;
  const basePath = toBasePathPrefix(config.basePath) || undefined;
  const pathnames = config.localeInPath === true ? config.pathnames : undefined;

  if (pathnames) validatePathnames(pathnames);

  /** The public path of `path` in `language`, translated either way. */
  const localize = (path: string, language: string): string =>
    toLocalizedPath(
      toInternalPath(path, language, pathnames) ?? path,
      language,
      pathnames
    );

  return (request) => {
    const { pathname } = request.nextUrl;

    if (
      basePath &&
      pathname !== basePath &&
      !pathname.startsWith(`${basePath}/`)
    ) {
      return NextResponse.next();
    }
    if (config.ignoredPaths.some((ignored) => pathname.startsWith(ignored))) {
      return NextResponse.next();
    }
    if (pathname === '/robots.txt' || STATIC_FILE.test(pathname)) {
      return NextResponse.next();
    }
    if (request.headers.has(REWRITTEN_HEADER)) return NextResponse.next();

    const cookieValue = request.cookies.get(config.cookieName)?.value;
    const language =
      (cookieValue &&
        findSupportedMatch(cookieValue, config.supportedLngs, nonExplicit)) ||
      matchLanguage(
        parseAcceptLanguage(request.headers.get('Accept-Language')),
        config.supportedLngs,
        config.fallbackLng,
        nonExplicit
      ) ||
      config.fallbackLng;

    if (!config.localeInPath) {
      const headers = new Headers(request.headers);
      headers.set(config.headerName, language);
      return NextResponse.next({ request: { headers } });
    }

    const prefix = basePath ?? '';
    const pathAfterBase = basePath ? pathname.slice(basePath.length) : pathname;
    const localeInPath = findLocaleInPath(
      pathAfterBase || '/',
      config.supportedLngs,
      nonExplicit
    );
    const languageInPath = localeInPath?.lng;
    const isInternal = config.localeInPath === 'internal';

    if (
      !isInternal &&
      config.hideDefaultLocale &&
      languageInPath === config.fallbackLng
    ) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = `${prefix}${localize(
        stripFirstSegment(pathAfterBase),
        config.fallbackLng
      )}`;
      const response = NextResponse.redirect(redirectUrl);
      persistLanguage(config, request, response, config.fallbackLng);
      return response;
    }

    const headers = new Headers(request.headers);
    headers.set(config.headerName, languageInPath || language);

    if (localeInPath && !localeInPath.exact) {
      const url = request.nextUrl.clone();
      url.pathname = `${prefix}/${localeInPath.lng}${pathAfterBase.replace(/^\/[^/]+/, '')}`;

      if (isInternal) {
        headers.set(REWRITTEN_HEADER, '1');
        return NextResponse.rewrite(url, { request: { headers } });
      }
      return NextResponse.redirect(url);
    }

    if (!languageInPath) {
      if (isInternal || config.hideDefaultLocale) {
        const rewriteLanguage = isInternal ? language : config.fallbackLng;
        let rewritePath = pathAfterBase;

        if (pathnames) {
          const internalPath = toInternalPath(
            pathAfterBase,
            rewriteLanguage,
            pathnames
          );
          const localizedPath = toLocalizedPath(
            pathAfterBase,
            rewriteLanguage,
            pathnames
          );

          if (internalPath) {
            rewritePath = internalPath;
          } else if (localizedPath !== pathAfterBase) {
            const redirectUrl = request.nextUrl.clone();
            redirectUrl.pathname = `${prefix}${localizedPath}`;
            return NextResponse.redirect(redirectUrl);
          }
        }

        const rewriteUrl = request.nextUrl.clone();
        rewriteUrl.pathname = `${prefix}/${rewriteLanguage}${rewritePath}`;
        headers.set(config.headerName, rewriteLanguage);
        headers.set(REWRITTEN_HEADER, '1');
        const response = NextResponse.rewrite(rewriteUrl, {
          request: { headers },
        });
        persistLanguage(config, request, response, rewriteLanguage);
        return response;
      }

      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = `${prefix}/${language}${localize(pathAfterBase, language)}`;
      const response = NextResponse.redirect(redirectUrl);
      persistLanguage(config, request, response, language);
      return response;
    }

    let response: NextResponse | undefined;

    if (pathnames) {
      const rest = stripFirstSegment(pathAfterBase);
      const internalPath = toInternalPath(rest, languageInPath, pathnames);
      const url = request.nextUrl.clone();

      if (internalPath !== undefined && internalPath !== rest) {
        url.pathname = `${prefix}/${languageInPath}${internalPath}`;
        headers.set(REWRITTEN_HEADER, '1');
        response = NextResponse.rewrite(url, { request: { headers } });
      } else if (internalPath === undefined) {
        const localizedPath = toLocalizedPath(rest, languageInPath, pathnames);
        if (localizedPath !== rest) {
          url.pathname = `${prefix}/${languageInPath}${localizedPath}`;
          return NextResponse.redirect(url);
        }
      }
    }

    response ??= NextResponse.next({ request: { headers } });

    // A navigation from a localized page keeps the cookie on that language.
    let refererUrl: URL | undefined;
    try {
      const referer = request.headers.get('referer');
      if (referer) refererUrl = new URL(referer);
    } catch {
      // An invalid referer is ignored.
    }

    if (refererUrl) {
      const nextBasePath = request.nextUrl.basePath;
      const refererPath =
        nextBasePath && refererUrl.pathname.startsWith(nextBasePath)
          ? refererUrl.pathname.slice(nextBasePath.length) || '/'
          : refererUrl.pathname;
      const languageInReferer = findLocaleInPath(
        basePath ? refererPath.slice(basePath.length) || '/' : refererPath,
        config.supportedLngs,
        nonExplicit
      );
      if (languageInReferer) {
        persistLanguage(config, request, response, languageInReferer.lng);
      }
    }

    return response;
  };
};

/** Alias of {@link createProxy} for `middleware.ts` (before Next.js 16). */
export const createMiddleware: typeof UpstreamCreateMiddleware = createProxy;
