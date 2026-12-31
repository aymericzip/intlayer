import { describe, expect, it } from 'bun:test';
import type { FastifyRequest } from 'fastify';
import {
  getTrustedClientIp,
  isIpAllowed,
  setTrustedClientIpHeader,
  TRUSTED_CLIENT_IP_HEADER,
} from './ipAccess';

const CLOUDFLARE_IP = '172.68.1.1';
const PROXY_IP = '::ffff:172.18.0.2';

const getIp = (
  remoteAddress: string | undefined,
  headers: Record<string, string | string[]> = {}
): string =>
  getTrustedClientIp({
    headers,
    socket: { remoteAddress },
  } as unknown as FastifyRequest);

describe('isIpAllowed', () => {
  it('allows every address without a list, and none with an empty one', () => {
    expect(isIpAllowed('203.0.113.7', null)).toBe(true);
    expect(isIpAllowed('203.0.113.7', undefined)).toBe(true);
    expect(isIpAllowed('203.0.113.7', [])).toBe(false);
  });

  it('matches addresses and ranges, IPv4 and IPv6', () => {
    const allowed = ['203.0.113.7', '198.51.100.0/24', '2001:db8::/32'];

    expect(isIpAllowed('203.0.113.7', allowed)).toBe(true);
    expect(isIpAllowed('::ffff:203.0.113.7', allowed)).toBe(true);
    expect(isIpAllowed('198.51.100.42', allowed)).toBe(true);
    expect(isIpAllowed('2001:DB8:1::5', allowed)).toBe(true);

    expect(isIpAllowed('203.0.113.8', allowed)).toBe(false);
    expect(isIpAllowed('198.51.101.1', allowed)).toBe(false);
    expect(isIpAllowed('2001:db9::1', allowed)).toBe(false);
  });

  it('refuses an unknown address, even with a range of every address', () => {
    expect(isIpAllowed('', ['0.0.0.0/0', '::/0'])).toBe(false);
    expect(isIpAllowed('unknown', ['0.0.0.0/0'])).toBe(false);
  });
});

describe('getTrustedClientIp', () => {
  it('reads the socket of a direct connection, whatever its headers say', () => {
    expect(
      getIp('203.0.113.7', {
        'x-forwarded-for': '198.51.100.1',
        'cf-connecting-ip': '198.51.100.1',
      })
    ).toBe('203.0.113.7');
  });

  it('ignores the entries a client adds to X-Forwarded-For', () => {
    expect(
      getIp(PROXY_IP, { 'x-forwarded-for': '198.51.100.1, 203.0.113.7' })
    ).toBe('203.0.113.7');
    expect(
      getIp(PROXY_IP, { 'x-forwarded-for': ['198.51.100.1', '203.0.113.7'] })
    ).toBe('203.0.113.7');
  });

  it('reads cf-connecting-ip only behind Cloudflare', () => {
    const headers = { 'cf-connecting-ip': '198.51.100.1' };

    expect(
      getIp(PROXY_IP, { ...headers, 'x-forwarded-for': CLOUDFLARE_IP })
    ).toBe('198.51.100.1');
    expect(
      getIp(PROXY_IP, { ...headers, 'x-forwarded-for': '203.0.113.7' })
    ).toBe('203.0.113.7');
  });

  it('keeps an internal client', () => {
    expect(getIp(PROXY_IP, { 'x-forwarded-for': '192.168.1.5' })).toBe(
      '192.168.1.5'
    );
    expect(getIp('::1')).toBe('::1');
    expect(getIp(undefined)).toBe('');
  });
});

describe('setTrustedClientIpHeader', () => {
  const getHeader = (
    remoteAddress: string | undefined,
    requestHeaders: Record<string, string>
  ): string | null => {
    const headers = new Headers({ [TRUSTED_CLIENT_IP_HEADER]: '192.0.2.1' });

    setTrustedClientIpHeader(headers, {
      headers: requestHeaders,
      socket: { remoteAddress },
    } as unknown as FastifyRequest);

    return headers.get(TRUSTED_CLIENT_IP_HEADER);
  };

  it('overwrites the value sent by the client', () => {
    expect(
      getHeader(PROXY_IP, {
        'x-forwarded-for': CLOUDFLARE_IP,
        'cf-connecting-ip': '198.51.100.1',
      })
    ).toBe('198.51.100.1');
    expect(getHeader('203.0.113.7', {})).toBe('203.0.113.7');
  });

  it('drops it when the address is unknown', () => {
    expect(getHeader(undefined, {})).toBeNull();
  });
});
