import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { dictionaryEndpoint } from '../getIntlayerAPI/dictionary';
import { getIntlayerAPIProxy } from '../proxy';
import { clearAccessTokenCache, createAuthManager } from './createAuthManager';
import { createIntlayerCMS } from './createIntlayerCMS';

const BACKEND_URL = 'https://back.test.intlayer.org';

const config = {
  auth: { clientId: 'client-id', clientSecret: 'client-secret' },
  studio: { backendURL: BACKEND_URL },
} as const;

/**
 * Builds a `fetch` mock that answers the OAuth2 token endpoint with a fresh
 * token and echoes a JSON `{ data }` payload for every other request, exposing
 * the captured calls for assertions.
 */
const createFetchMock = (accessToken = 'access-token') => {
  const calls: { url: string; init?: RequestInit }[] = [];

  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });

    const isTokenEndpoint = url.includes('/oauth2/token');

    return {
      ok: true,
      json: async () =>
        isTokenEndpoint
          ? {
              data: {
                accessToken,
                accessTokenExpiresAt: new Date(
                  Date.now() + 60 * 60 * 1000
                ).toISOString(),
              },
            }
          : { data: [] },
    };
  });

  return { fetchMock, calls };
};

const getAuthorizationHeader = (init?: RequestInit): string | undefined =>
  (init?.headers as Record<string, string> | undefined)?.Authorization;

describe('createIntlayerCMS', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    clearAccessTokenCache();
  });

  it('fetches an access token, then injects it on dictionary reads', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    const cms = createIntlayerCMS(config);
    await dictionaryEndpoint(cms).getDictionaries();

    const tokenCall = calls.find((call) => call.url.includes('/oauth2/token'));
    const dictionaryCall = calls.find((call) =>
      call.url.includes('/api/dictionary')
    );

    expect(tokenCall?.url).toBe(`${BACKEND_URL}/oauth2/token`);
    expect(dictionaryCall?.url).toStartWith(`${BACKEND_URL}/api/dictionary`);
    expect(getAuthorizationHeader(dictionaryCall?.init)).toBe(
      'Bearer access-token'
    );
  });

  it('authenticates the first CLI project lookup with an access key', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    const api = getIntlayerAPIProxy({}, config);
    await api.oAuth.getCliSessionMe();
    await api.project.pushProjectConfiguration({});

    expect(calls.map(({ url }) => url)).toEqual([
      `${BACKEND_URL}/oauth2/token`,
      `${BACKEND_URL}/api/cli-session/me`,
      `${BACKEND_URL}/api/project/configuration`,
    ]);
    expect(calls.map(({ init }) => getAuthorizationHeader(init))).toEqual([
      undefined,
      'Bearer access-token',
      'Bearer access-token',
    ]);
  });

  it('does not repeat a configuration push after an empty HTTP 200', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      const result = await fetchMock(url, init);
      return url.endsWith('/configuration') ? new Response(null) : result;
    });

    const api = getIntlayerAPIProxy({}, config);
    await expect(
      api.project.pushProjectConfiguration({})
    ).rejects.toMatchObject({
      name: 'FetcherError',
      status: 200,
    });
    expect(
      calls.filter(({ url }) => url.endsWith('/configuration'))
    ).toHaveLength(1);
  });

  it('reuses the cached token across multiple calls', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    const cms = createIntlayerCMS(config);
    const dictionary = dictionaryEndpoint(cms);
    await dictionary.getDictionaries();
    await dictionary.pushDictionaries([]);

    const tokenCalls = calls.filter((call) =>
      call.url.includes('/oauth2/token')
    );

    expect(tokenCalls).toHaveLength(1);
  });

  it('shares the token across instances built with the same credentials', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    await Promise.all([
      dictionaryEndpoint(createIntlayerCMS(config)).getDictionaries(),
      dictionaryEndpoint(createIntlayerCMS(config)).getDictionaries(),
    ]);
    await dictionaryEndpoint(createIntlayerCMS(config)).getDictionaries();

    const tokenCalls = calls.filter((call) =>
      call.url.includes('/oauth2/token')
    );

    expect(tokenCalls).toHaveLength(1);
  });

  it('skips authentication entirely when no credentials are available', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    const cms = createIntlayerCMS({
      studio: { backendURL: BACKEND_URL },
    });
    await dictionaryEndpoint(cms).getDictionaries();

    const tokenCall = calls.find((call) => call.url.includes('/oauth2/token'));
    const dictionaryCall = calls.find((call) =>
      call.url.includes('/api/dictionary')
    );

    expect(tokenCall).toBeUndefined();
    expect(dictionaryCall?.url).toStartWith(`${BACKEND_URL}/api/dictionary`);
    expect(getAuthorizationHeader(dictionaryCall?.init)).toBeUndefined();
  });

  it('uses a session token directly without an OAuth2 exchange', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    const cms = createIntlayerCMS(config, {
      sessionToken: 'clisession_abc',
    });
    await dictionaryEndpoint(cms).getDictionaries();

    const tokenCall = calls.find((call) => call.url.includes('/oauth2/token'));
    const dictionaryCall = calls.find((call) =>
      call.url.includes('/api/dictionary')
    );

    expect(tokenCall).toBeUndefined();
    expect(getAuthorizationHeader(dictionaryCall?.init)).toBe(
      'Bearer clisession_abc'
    );
  });
});

describe('createAuthManager', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    clearAccessTokenCache();
  });

  it('exposes withAuth to authenticate a single bound method', async () => {
    const { fetchMock, calls } = createFetchMock('single-token');
    vi.stubGlobal('fetch', fetchMock);

    const authManager = createAuthManager(config);

    const protectedMethod = authManager.withAuth(async () => {
      // Read the header at call time, after the manager applied the token.
      return getAuthorizationHeader(authManager.fetcherOptions);
    });

    const header = await protectedMethod();

    expect(header).toBe('Bearer single-token');
    expect(calls.some((call) => call.url.includes('/oauth2/token'))).toBe(true);
  });

  it('only refreshes the token when a call fails on authentication', async () => {
    const { fetchMock, calls } = createFetchMock();
    vi.stubGlobal('fetch', fetchMock);

    const authManager = createAuthManager(config);
    const failWithStatus = (status: number) =>
      authManager.withAuth(async () => {
        throw Object.assign(new Error(`status ${status}`), { status });
      });

    await expect(failWithStatus(404)()).rejects.toThrow('status 404');
    expect(
      calls.filter((call) => call.url.includes('/oauth2/token'))
    ).toHaveLength(1);

    await expect(failWithStatus(401)()).rejects.toThrow('status 401');
    expect(
      calls.filter((call) => call.url.includes('/oauth2/token'))
    ).toHaveLength(2);
  });
});
