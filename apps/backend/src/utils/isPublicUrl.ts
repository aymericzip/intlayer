import { lookup as dnsLookup } from 'node:dns/promises';
import net from 'node:net';
import { isPrivateOrReservedIp } from './isPublicAddress';
import {
  getPublicNetworkProxyUrl,
  PROXY_FAILURE_HEADER,
  type ProxyFailure,
} from './publicNetworkProxy';

export { isPrivateOrReservedIp };

/**
 * Whether a URL is safe for the server to request: `http(s)` only, and every
 * address its hostname resolves to is public (SSRF prevention).
 */
export const isPublicHttpUrl = async (url: string): Promise<boolean> => {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return false;
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return false;
  }

  const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(hostname)) return !isPrivateOrReservedIp(hostname);

  try {
    const addresses = await dnsLookup(hostname, { all: true });
    return (
      addresses.length > 0 &&
      addresses.every(({ address }) => !isPrivateOrReservedIp(address))
    );
  } catch {
    return false;
  }
};

/**
 * Memoizes {@link isPublicHttpUrl} per origin, for checking the many requests
 * of one page load (e.g. a Puppeteer request interceptor).
 */
export const createPublicUrlChecker = (): ((
  url: string
) => Promise<boolean>) => {
  const resultsByOrigin = new Map<string, Promise<boolean>>();

  return (url) => {
    let origin: string;
    try {
      origin = new URL(url).origin;
    } catch {
      return Promise.resolve(false);
    }

    let result = resultsByOrigin.get(origin);
    if (!result) {
      result = isPublicHttpUrl(url);
      resultsByOrigin.set(origin, result);
    }
    return result;
  };
};

/** Thrown when a URL, or a redirect it leads to, is not a public address. */
export class UnsafeUrlError extends Error {
  constructor(url: string) {
    let origin = url;
    try {
      origin = new URL(url).origin;
    } catch {
      // Keep the raw value
    }
    super(`URL must be a public http(s) address: ${origin}`);
    this.name = 'UnsafeUrlError';
  }
}

const DEFAULT_MAX_REDIRECTS = 5;

/**
 * One request sent through the local proxy, which refuses non-public
 * addresses at connection time. Redirects follow `init.redirect`.
 *
 * @throws {UnsafeUrlError} When the host leads to a non-public address.
 */
export const fetchThroughPublicProxy = async (
  url: string,
  init: RequestInit = {}
): Promise<Response> => {
  const proxy = await getPublicNetworkProxyUrl();
  const response = await fetch(url, { ...init, proxy });
  const failure = response.headers.get(
    PROXY_FAILURE_HEADER
  ) as ProxyFailure | null;

  if (failure === 'forbidden') throw new UnsafeUrlError(url);
  if (failure) throw new Error(`Unable to connect to ${new URL(url).origin}`);

  return response;
};

/**
 * `fetch` for URLs a user chose (webhooks, self-managed GitLab, scanned
 * sites): every hop, redirects included, must pass {@link isPublicHttpUrl},
 * and connects to the address that was checked.
 * Redirects are followed by hand with fetch's rules (301/302 after a POST and
 * 303 continue as a GET without body).
 *
 * @throws {UnsafeUrlError} When the URL or a redirect target is not public.
 */
export const fetchPublicHttpUrl = async (
  url: string | URL,
  init: RequestInit = {},
  maxRedirects = DEFAULT_MAX_REDIRECTS
): Promise<Response> => {
  let currentUrl = String(url);
  let currentInit: RequestInit = init;

  for (let redirectCount = 0; ; redirectCount++) {
    if (!(await isPublicHttpUrl(currentUrl))) {
      throw new UnsafeUrlError(currentUrl);
    }

    const response = await fetchThroughPublicProxy(currentUrl, {
      ...currentInit,
      redirect: 'manual',
    });

    const location = response.headers.get('location');
    const isRedirect = response.status >= 300 && response.status < 400;
    if (!isRedirect || !location) return response;

    if (redirectCount >= maxRedirects) {
      throw new Error(`Too many redirects fetching ${new URL(url).origin}`);
    }

    const method = (currentInit.method ?? 'GET').toUpperCase();
    if (
      response.status === 303 ||
      ((response.status === 301 || response.status === 302) &&
        method === 'POST')
    ) {
      currentInit = { ...currentInit, method: 'GET', body: undefined };
    }

    currentUrl = new URL(location, currentUrl).href;
  }
};
