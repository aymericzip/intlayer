import { BlockList, isIP, isIPv6 } from 'node:net';
import type { FastifyRequest } from 'fastify';

/** Address ranges of Cloudflare (https://www.cloudflare.com/ips/). */
const CLOUDFLARE_IP_RANGES = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

/** Loopback, private and link-local ranges: the proxies next to the backend. */
const INTERNAL_IP_RANGES = [
  '127.0.0.0/8',
  '10.0.0.0/8',
  '172.16.0.0/12',
  '192.168.0.0/16',
  '169.254.0.0/16',
  '100.64.0.0/10',
  '::1',
  'fc00::/7',
  'fe80::/10',
];

/** Prefix of an IPv4 address mapped into IPv6 (`::ffff:1.2.3.4`). */
const IPV4_MAPPED_PREFIX = /^::ffff:(?=\d+\.)/;

const getIpFamily = (address: string): 'ipv4' | 'ipv6' =>
  isIPv6(address) ? 'ipv6' : 'ipv4';

/** Trims an address, its zone index and its IPv4-mapped prefix. */
const normalizeIp = (address: string): string =>
  (address.trim().toLowerCase().split('%')[0] ?? '').replace(
    IPV4_MAPPED_PREFIX,
    ''
  );

/** Builds the matcher of a list of addresses and CIDR ranges. */
const createIpMatcher = (ipRanges: readonly string[]): BlockList => {
  const matcher = new BlockList();

  for (const ipRange of ipRanges) {
    const [address = '', prefixLength] = ipRange.split('/');

    if (prefixLength === undefined) {
      matcher.addAddress(address, getIpFamily(address));
    } else {
      matcher.addSubnet(address, Number(prefixLength), getIpFamily(address));
    }
  }

  return matcher;
};

const matchesIp = (matcher: BlockList, address: string): boolean =>
  isIP(address) !== 0 && matcher.check(address, getIpFamily(address));

const cloudflareMatcher = createIpMatcher(CLOUDFLARE_IP_RANGES);
const internalMatcher = createIpMatcher(INTERNAL_IP_RANGES);

/**
 * Whether an address belongs to a list of addresses and CIDR ranges.
 *
 * @param ip - Address of the client.
 * @param allowedIpAddresses - Allowed list, `null` when unrestricted.
 */
export const isIpAllowed = (
  ip: string,
  allowedIpAddresses: readonly string[] | null | undefined
): boolean =>
  !allowedIpAddresses ||
  matchesIp(createIpMatcher(allowedIpAddresses), normalizeIp(ip));

/**
 * Client address fit for access control. `getRequestClientIp` trusts headers a
 * client can send itself, which is only acceptable for rate limits.
 *
 * Reads the hops from the nearest one: each proxy appends the address that
 * reached it, so the first public hop is genuine. `cf-connecting-ip` is only
 * read when that hop is Cloudflare. Any other public proxy is itself the client.
 *
 * @returns The address, or an empty string when unknown.
 */
export const getTrustedClientIp = (request: FastifyRequest): string => {
  const forwardedFor = [request.headers['x-forwarded-for'] ?? []]
    .flat()
    .join(',')
    .split(',')
    .reverse();

  const hops = [request.socket.remoteAddress ?? '', ...forwardedFor]
    .map(normalizeIp)
    .filter(Boolean);

  const nearestPublicHop = hops.find((hop) => !matchesIp(internalMatcher, hop));

  // Every hop is internal: the client is on the network of the backend
  if (!nearestPublicHop) return hops.at(-1) ?? '';

  const cloudflareClientIp = [request.headers['cf-connecting-ip'] ?? []]
    .flat()
    .at(0);

  return cloudflareClientIp && matchesIp(cloudflareMatcher, nearestPublicHop)
    ? normalizeIp(cloudflareClientIp)
    : nearestPublicHop;
};

/**
 * Header carrying the client address to Better Auth, which counts the login
 * attempts per address. Always overwritten: a client may send it too.
 */
export const TRUSTED_CLIENT_IP_HEADER = 'x-intlayer-client-ip';

/** Replaces the trusted address header with the address of the request. */
export const setTrustedClientIpHeader = (
  headers: Headers,
  request: FastifyRequest
): void => {
  const clientIp = getTrustedClientIp(request);

  if (clientIp) {
    headers.set(TRUSTED_CLIENT_IP_HEADER, clientIp);
  } else {
    headers.delete(TRUSTED_CLIENT_IP_HEADER);
  }
};
