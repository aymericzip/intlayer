import { lookup as dnsLookup } from 'node:dns/promises';
import net from 'node:net';

/** Address ranges that are not publicly routable. */
const NON_PUBLIC_RANGES: [
  network: string,
  prefix: number,
  type: 'ipv4' | 'ipv6',
][] = [
  ['0.0.0.0', 8, 'ipv4'], // "this" network
  ['10.0.0.0', 8, 'ipv4'], // private
  ['100.64.0.0', 10, 'ipv4'], // CGNAT
  ['127.0.0.0', 8, 'ipv4'], // loopback
  ['169.254.0.0', 16, 'ipv4'], // link-local / cloud metadata
  ['172.16.0.0', 12, 'ipv4'], // private
  ['192.0.0.0', 24, 'ipv4'], // IETF protocol assignments
  ['192.0.2.0', 24, 'ipv4'], // documentation
  ['192.168.0.0', 16, 'ipv4'], // private
  ['198.18.0.0', 15, 'ipv4'], // benchmarking
  ['198.51.100.0', 24, 'ipv4'], // documentation
  ['203.0.113.0', 24, 'ipv4'], // documentation
  ['224.0.0.0', 3, 'ipv4'], // multicast & reserved, up to 255.255.255.255
  ['::', 96, 'ipv6'], // unspecified, loopback, IPv4-compatible (`::7f00:1`)
  ['64:ff9b::', 96, 'ipv6'], // NAT64, embeds an IPv4 address
  ['64:ff9b:1::', 48, 'ipv6'], // local NAT64
  ['100::', 64, 'ipv6'], // discard
  ['2001:db8::', 32, 'ipv6'], // documentation
  ['fc00::', 7, 'ipv6'], // unique local
  ['fe80::', 10, 'ipv6'], // link-local
  ['ff00::', 8, 'ipv6'], // multicast
];

/**
 * Non-public ranges. `BlockList` also matches IPv4-mapped IPv6 addresses in
 * either form (`::ffff:127.0.0.1`, `::ffff:7f00:1`) against the IPv4 ranges.
 */
const nonPublicAddresses = new net.BlockList();
for (const [network, prefix, type] of NON_PUBLIC_RANGES) {
  nonPublicAddresses.addSubnet(network, prefix, type);
}

/**
 * Whether an IP address is private, loopback, link-local, unspecified or
 * otherwise not publicly routable. Covers IPv4 and IPv6.
 */
export const isPrivateOrReservedIp = (ip: string): boolean => {
  if (net.isIPv4(ip)) return nonPublicAddresses.check(ip, 'ipv4');
  if (net.isIPv6(ip)) return nonPublicAddresses.check(ip, 'ipv6');

  // Unknown format — treat as unsafe
  return true;
};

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
 * `fetch` for URLs a user chose (webhooks, self-managed GitLab, scanned
 * sites): every hop, redirects included, must pass {@link isPublicHttpUrl}.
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

    const response = await fetch(currentUrl, {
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
