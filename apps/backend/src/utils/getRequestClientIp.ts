import { isIPv6 } from 'node:net';
import type { FastifyRequest } from 'fastify';

/**
 * Headers set by the CDN with the address that opened the connection. The CDN
 * overwrites them, unlike `X-Forwarded-For`, whose left-most entry (what
 * Fastify's `trustProxy: true` returns as `request.ip`) is client-supplied.
 */
const CDN_CLIENT_IP_HEADERS = ['cf-connecting-ip', 'true-client-ip'] as const;

/** Hextets kept from an IPv6 address: a /64 is one subscriber line. */
const IPV6_PREFIX_HEXTET_COUNT = 4;

/** Prefix of an IPv4 address mapped into IPv6 (`::ffff:1.2.3.4`). */
const IPV4_MAPPED_PREFIX = '::ffff:';

/** Reads a request header as a single non-empty string. */
const readHeader = (
  request: FastifyRequest,
  headerName: string
): string | undefined => {
  const headerValue = request.headers[headerName];
  const value = Array.isArray(headerValue) ? headerValue[0] : headerValue;

  return value?.trim() || undefined;
};

/**
 * Client address of a request: the CDN's connecting IP, else Fastify's
 * (trust proxy), else the socket peer. `unknown` when none is available.
 */
export const getRequestClientIp = (request: FastifyRequest): string =>
  CDN_CLIENT_IP_HEADERS.map((headerName) =>
    readHeader(request, headerName)
  ).find(Boolean) ??
  request.ip ??
  request.socket?.remoteAddress ??
  'unknown';

/** Expands an IPv6 address to its eight hextets (`::` filled with zeros). */
const expandIPv6Hextets = (address: string): string[] => {
  const [head = '', tail] = address.split('::');
  const toHextets = (part: string): string[] =>
    part === ''
      ? []
      : part
          .split(':')
          // An embedded IPv4 tail (`::1.2.3.4`) spans two hextets
          .flatMap((hextet) => (hextet.includes('.') ? ['0', '0'] : [hextet]));

  const headHextets = toHextets(head);

  if (tail === undefined) return headHextets;

  const tailHextets = toHextets(tail);
  const missingHextetCount = 8 - headHextets.length - tailHextets.length;

  return [
    ...headHextets,
    ...Array.from({ length: missingHextetCount }, () => '0'),
    ...tailHextets,
  ];
};

/**
 * Normalizes an address into a rate-limit key: IPv4-mapped IPv6 becomes plain
 * IPv4, and IPv6 is reduced to its /64 so that rotating through the addresses
 * of one line does not reset the counter.
 *
 * @example
 * getRateLimitKeyFromIp('::ffff:203.0.113.7'); // '203.0.113.7'
 * getRateLimitKeyFromIp('2001:db8:1:2:aaaa::1'); // '2001:db8:1:2::/64'
 */
export const getRateLimitKeyFromIp = (ip: string): string => {
  const address = ip.trim().toLowerCase();

  if (address.startsWith(IPV4_MAPPED_PREFIX) && address.includes('.')) {
    return address.slice(IPV4_MAPPED_PREFIX.length);
  }

  // Drop a zone index (`fe80::1%eth0`) before validating
  const addressWithoutZone = address.split('%')[0] ?? address;

  if (!isIPv6(addressWithoutZone)) return address;

  const prefixHextets = expandIPv6Hextets(addressWithoutZone)
    .slice(0, IPV6_PREFIX_HEXTET_COUNT)
    .map((hextet) => Number.parseInt(hextet, 16).toString(16));

  return `${prefixHextets.join(':')}::/64`;
};

/** Rate-limit key of a request: its client address, normalized. */
export const getRequestRateLimitKey = (request: FastifyRequest): string =>
  getRateLimitKeyFromIp(getRequestClientIp(request));
