import { describe, expect, it } from 'bun:test';
import type { FastifyRequest } from 'fastify';
import {
  getRateLimitKeyFromIp,
  getRequestClientIp,
  getRequestRateLimitKey,
} from './getRequestClientIp';

const createRequest = (
  headers: Record<string, string | string[]>,
  ip?: string,
  remoteAddress?: string
): FastifyRequest =>
  ({ headers, ip, socket: { remoteAddress } }) as unknown as FastifyRequest;

describe('getRequestClientIp', () => {
  it('prefers the CDN connecting IP over the spoofable request.ip', () => {
    const request = createRequest(
      { 'cf-connecting-ip': '198.51.100.4', 'x-forwarded-for': '1.1.1.1' },
      '1.1.1.1'
    );

    expect(getRequestClientIp(request)).toBe('198.51.100.4');
  });

  it('falls back to true-client-ip, then request.ip, then the socket', () => {
    expect(
      getRequestClientIp(createRequest({ 'true-client-ip': '198.51.100.5' }))
    ).toBe('198.51.100.5');
    expect(getRequestClientIp(createRequest({}, '203.0.113.9'))).toBe(
      '203.0.113.9'
    );
    expect(
      getRequestClientIp(createRequest({}, undefined, '203.0.113.10'))
    ).toBe('203.0.113.10');
    expect(getRequestClientIp(createRequest({}))).toBe('unknown');
  });

  it('ignores an empty CDN header', () => {
    expect(
      getRequestClientIp(
        createRequest({ 'cf-connecting-ip': '  ' }, '203.0.113.9')
      )
    ).toBe('203.0.113.9');
  });
});

describe('getRateLimitKeyFromIp', () => {
  it('keeps IPv4 as is', () => {
    expect(getRateLimitKeyFromIp('203.0.113.7')).toBe('203.0.113.7');
  });

  it('unwraps IPv4-mapped IPv6', () => {
    expect(getRateLimitKeyFromIp('::ffff:203.0.113.7')).toBe('203.0.113.7');
  });

  it('groups every address of an IPv6 /64 under one key', () => {
    const firstAddressKey = getRateLimitKeyFromIp('2001:db8:1:2:aaaa::1');
    const secondAddressKey = getRateLimitKeyFromIp(
      '2001:0DB8:0001:0002:ffff:eeee:dddd:cccc'
    );

    expect(firstAddressKey).toBe('2001:db8:1:2::/64');
    expect(secondAddressKey).toBe(firstAddressKey);
  });

  it('expands compressed IPv6 prefixes and drops zone indexes', () => {
    expect(getRateLimitKeyFromIp('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(getRateLimitKeyFromIp('fe80::1%eth0')).toBe('fe80:0:0:0::/64');
    expect(getRateLimitKeyFromIp('::1')).toBe('0:0:0:0::/64');
  });

  it('returns non-IP values unchanged', () => {
    expect(getRateLimitKeyFromIp('unknown')).toBe('unknown');
  });
});

describe('getRequestRateLimitKey', () => {
  it('normalizes the client address of the request', () => {
    expect(
      getRequestRateLimitKey(
        createRequest({ 'cf-connecting-ip': '2001:db8:1:2:3:4:5:6' })
      )
    ).toBe('2001:db8:1:2::/64');
  });
});
