import { afterEach, describe, expect, it, vi } from 'bun:test';

let rebindLookupCount = 0;

// No DNS in tests: hosts containing "internal" resolve to a private address,
// "rebind" ones to a public address first, then to a private one.
vi.mock('node:dns/promises', () => {
  const lookup = async (hostname: string) => {
    const isPrivate =
      hostname.includes('internal') ||
      (hostname.includes('rebind') && rebindLookupCount++ > 0);
    return [{ address: isPrivate ? '127.0.0.1' : '93.184.216.34', family: 4 }];
  };
  return { lookup, default: { lookup } };
});

import {
  createPublicUrlChecker,
  fetchPublicHttpUrl,
  isPrivateOrReservedIp,
  isPublicHttpUrl,
  UnsafeUrlError,
} from './isPublicUrl';

describe('isPrivateOrReservedIp', () => {
  it.each([
    '127.0.0.1',
    '10.1.2.3',
    '172.20.0.1',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.1',
    '0.0.0.0',
    '::1',
    '::',
    'fd00::1',
    'fe80::1',
    '::ffff:127.0.0.1',
    '::ffff:7f00:1',
    '::7f00:1',
    '64:ff9b::a9fe:a9fe',
    '255.255.255.255',
    '198.18.0.1',
  ])('blocks %s', (ip) => {
    expect(isPrivateOrReservedIp(ip)).toBe(true);
  });

  it.each(['8.8.8.8', '172.32.0.1', '2606:4700::1111', '::ffff:8.8.8.8'])(
    'allows %s',
    (ip) => {
      expect(isPrivateOrReservedIp(ip)).toBe(false);
    }
  );
});

describe('isPublicHttpUrl', () => {
  it('rejects non-http schemes and private IP literals without DNS', async () => {
    expect(await isPublicHttpUrl('file:///etc/passwd')).toBe(false);
    expect(await isPublicHttpUrl('http://127.0.0.1:3000/')).toBe(false);
    expect(await isPublicHttpUrl('http://[::1]/')).toBe(false);
    expect(await isPublicHttpUrl('not a url')).toBe(false);
    expect(await isPublicHttpUrl('https://8.8.8.8/')).toBe(true);
  });
});

describe('isPublicHttpUrl hostnames', () => {
  it('rejects IPv4-mapped IPv6 literals in their normalized form', async () => {
    expect(await isPublicHttpUrl('http://[::ffff:127.0.0.1]/')).toBe(false);
    expect(await isPublicHttpUrl('http://[::ffff:a9fe:a9fe]/')).toBe(false);
  });

  it('rejects hostnames resolving to private addresses', async () => {
    expect(await isPublicHttpUrl('https://gitlab.internal/')).toBe(false);
    expect(await isPublicHttpUrl('https://gitlab.com/')).toBe(true);
  });

  it('memoizes the check per origin', async () => {
    const isPublicRequestUrl = createPublicUrlChecker();

    expect(await isPublicRequestUrl('https://example.com/a.js')).toBe(true);
    expect(await isPublicRequestUrl('https://app.internal/b.js')).toBe(false);
    expect(await isPublicRequestUrl('not a url')).toBe(false);
  });
});

describe('fetchPublicHttpUrl', () => {
  const redirectTo = (location: string, status = 302) =>
    new Response(null, { status, headers: { location } });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('never requests a private address', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    await expect(
      fetchPublicHttpUrl('http://169.254.169.254/latest/meta-data/')
    ).rejects.toBeInstanceOf(UnsafeUrlError);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('blocks a host that turns private after the check', async () => {
    const internalServer = Bun.serve({
      port: 0,
      hostname: '127.0.0.1',
      fetch: () => new Response('internal data'),
    });

    try {
      await expect(
        fetchPublicHttpUrl(`http://rebind.test:${internalServer.port}/`)
      ).rejects.toBeInstanceOf(UnsafeUrlError);
      expect(rebindLookupCount).toBe(2);
    } finally {
      await internalServer.stop(true);
    }
  });

  it('blocks a redirect to a private address', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(redirectTo('http://127.0.0.1:6379/'));

    await expect(
      fetchPublicHttpUrl('https://example.com/hook', { method: 'POST' })
    ).rejects.toBeInstanceOf(UnsafeUrlError);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("follows public redirects with fetch's method rules", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(redirectTo('/moved', 307))
      .mockResolvedValueOnce(redirectTo('https://example.org/final', 302))
      .mockResolvedValueOnce(new Response('ok'));

    const response = await fetchPublicHttpUrl('https://example.com/hook', {
      method: 'POST',
      body: 'payload',
    });

    expect(await response.text()).toBe('ok');
    expect(
      fetchSpy.mock.calls.map(([url, init]) => [url, init?.method])
    ).toEqual([
      ['https://example.com/hook', 'POST'],
      ['https://example.com/moved', 'POST'],
      ['https://example.org/final', 'GET'],
    ]);
    expect(fetchSpy.mock.calls[2]?.[1]?.body).toBeUndefined();
  });

  it('stops after the redirect limit', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      redirectTo('https://example.com/loop')
    );

    await expect(
      fetchPublicHttpUrl('https://example.com/loop', {}, 2)
    ).rejects.toThrow('Too many redirects');
  });
});
