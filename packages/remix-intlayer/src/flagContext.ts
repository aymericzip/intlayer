import {
  FLAG_VISITOR_COOKIE_NAME,
  getFlagDevice,
  parseForcedFlagValues,
} from '@intlayer/core/flags';
import { getCookie } from '@intlayer/core/utils';
import type { FlagContext } from '@intlayer/types/flag';
import { SetCookie } from 'remix/headers';
import { type ContextKey, createContextKey } from 'remix/router';

/** Lifetime of the visitor cookie: 400 days, the most browsers keep. */
const VISITOR_COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60;

/** Headers CDNs and hosts set to the country of the visitor. */
const COUNTRY_HEADERS = [
  'cf-ipcountry',
  'x-vercel-ip-country',
  'cloudfront-viewer-country',
] as const;

/**
 * Visitor of a request, as `getFlag`, `getFlags` and the flag-driven
 * dictionaries of `useIntlayer` read it. Built on its first read only.
 */
export type RequestFlagContext = {
  /** Context of the visitor: id, locale, path, device, country, forced values. */
  getContext: () => FlagContext;
  /**
   * `Set-Cookie` value storing a visitor id created for this request, so the
   * next requests keep it. `undefined` when the request carried one, or when
   * no flag was read.
   */
  getVisitorCookie: () => string | undefined;
};

/** Request-context key holding the {@link RequestFlagContext} of a request. */
export const IntlayerFlagContext: ContextKey<RequestFlagContext | undefined> =
  createContextKey<RequestFlagContext | undefined>(undefined);

/** First country header set on the request, upper-cased (`FR`). */
const getCountry = (headers: Headers): string | undefined => {
  for (const headerName of COUNTRY_HEADERS) {
    const country = headers.get(headerName);

    // `XX` / `T1`: unknown country or Tor, as Cloudflare sends them
    if (country && country !== 'XX' && country !== 'T1') {
      return country.toUpperCase();
    }
  }

  return undefined;
};

/**
 * Builds the visitor of a request for the feature flags: the anonymous id of
 * the `INTLAYER_VISITOR` cookie (created when missing), the locale of the
 * request, the pathname as the browser shows it, the device of the
 * `User-Agent`, the country of the CDN headers and the values forced with
 * `?intlayer_force=`.
 *
 * @param request - Incoming request, as the browser sent it.
 * @param getLocale - Locale the request resolved to.
 */
export const createRequestFlagContext = (
  request: Request,
  getLocale: () => string | undefined
): RequestFlagContext => {
  const { headers } = request;
  let flagContext: FlagContext | undefined;
  let createdVisitorId: string | undefined;

  const getContext = (): FlagContext => {
    if (flagContext) return flagContext;

    const url = new URL(request.url);
    const cookieVisitorId = getCookie(
      FLAG_VISITOR_COOKIE_NAME,
      headers.get('cookie') ?? undefined
    );

    if (!cookieVisitorId) createdVisitorId = crypto.randomUUID();

    flagContext = {
      visitorId: cookieVisitorId ?? createdVisitorId,
      locale: getLocale(),
      country: getCountry(headers),
      url: url.pathname,
      device: getFlagDevice(headers.get('user-agent') ?? ''),
      forced: parseForcedFlagValues(url.search),
    };

    return flagContext;
  };

  return {
    getContext,
    getVisitorCookie: () =>
      createdVisitorId
        ? new SetCookie({
            name: FLAG_VISITOR_COOKIE_NAME,
            value: createdVisitorId,
            path: '/',
            maxAge: VISITOR_COOKIE_MAX_AGE_SECONDS,
            sameSite: 'Lax',
          }).toString()
        : undefined,
  };
};
