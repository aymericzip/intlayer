import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { createPublicTokenManager } from './publicToken';

const BACKEND_URL = 'https://back.intlayer.org';
const CLIENT_ID = 'public_client_id';

/** Resolves once the pending microtasks of the exchange have settled. */
const flushMicrotasks = () =>
  new Promise<void>((resolve) => setTimeout(resolve));

const mockExchange = (data: unknown, ok = true) =>
  vi.fn().mockResolvedValue({ ok, json: async () => ({ data }) });

describe('createPublicTokenManager', () => {
  beforeEach(() => {
    window.sessionStorage?.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('exposes no token before the exchange resolves', () => {
    vi.stubGlobal('fetch', mockExchange({ token: 'tok', expiresIn: 3600 }));

    const manager = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });
    manager.prime();

    // Synchronous by contract: the flush-on-hide path cannot await.
    expect(manager.getToken()).toBeUndefined();
  });

  it('exchanges the public client id for a token', async () => {
    const fetchMock = mockExchange({ token: 'tok', expiresIn: 3600 });
    vi.stubGlobal('fetch', fetchMock);

    const manager = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });
    manager.prime();
    await flushMicrotasks();

    expect(manager.getToken()).toBe('tok');

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${BACKEND_URL}/api/public/token`);
    expect(init.credentials).toBe('omit');
    expect(JSON.parse(init.body)).toEqual({ clientId: CLIENT_ID });
  });

  it('de-duplicates concurrent and repeated priming', async () => {
    const fetchMock = mockExchange({ token: 'tok', expiresIn: 3600 });
    vi.stubGlobal('fetch', fetchMock);

    const manager = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });
    manager.prime();
    manager.prime();
    await flushMicrotasks();
    manager.prime();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reuses a token cached by an earlier page of the same tab', async () => {
    const fetchMock = mockExchange({ token: 'tok', expiresIn: 3600 });
    vi.stubGlobal('fetch', fetchMock);

    const first = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });
    first.prime();
    await flushMicrotasks();

    // A fresh manager stands in for the next navigation in the same tab.
    const second = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });

    expect(second.getToken()).toBe('tok');
    second.prime();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('treats a token near its expiry as unusable', async () => {
    // Shorter than the one-minute refresh margin.
    vi.stubGlobal('fetch', mockExchange({ token: 'tok', expiresIn: 10 }));

    const manager = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });
    manager.prime();
    await flushMicrotasks();

    expect(manager.getToken()).toBeUndefined();
  });

  it('logs a refused client id once, with the logger of the config', async () => {
    const error = vi.fn();
    const refusedClientId = 'refused_client_id';
    vi.stubGlobal('fetch', mockExchange({ token: null, expiresIn: 0 }));

    // A remounted provider creates a new manager
    for (let mount = 0; mount < 2; mount++) {
      const manager = createPublicTokenManager({
        backendURL: BACKEND_URL,
        clientId: refusedClientId,
        log: { mode: 'default', prefix: '[app]', error },
      });
      manager.prime();
      await flushMicrotasks();
      manager.prime();
      await flushMicrotasks();

      expect(manager.getToken()).toBeUndefined();
    }

    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      '[app]',
      expect.stringContaining(refusedClientId)
    );
  });

  it('logs nothing when the logger of the config is disabled', async () => {
    const error = vi.fn();
    vi.stubGlobal('fetch', mockExchange({ token: null, expiresIn: 0 }));

    createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: 'silenced_client_id',
      log: { mode: 'disabled', prefix: '[app]', error },
    }).prime();
    await flushMicrotasks();

    expect(error).not.toHaveBeenCalled();
  });

  it('swallows a failing exchange', async () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    const manager = createPublicTokenManager({
      backendURL: BACKEND_URL,
      clientId: CLIENT_ID,
    });

    expect(() => manager.prime()).not.toThrow();
    await flushMicrotasks();
    expect(manager.getToken()).toBeUndefined();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('never exchanges without a public client id', () => {
    const fetchMock = mockExchange({ token: 'tok', expiresIn: 3600 });
    vi.stubGlobal('fetch', fetchMock);

    createPublicTokenManager({ backendURL: BACKEND_URL }).prime();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  describe('identify', () => {
    /** Unsigned JWT of a user: the SDK never verifies it. */
    const createUserToken = (subject: string) =>
      `header.${btoa(JSON.stringify({ sub: subject }))}.signature`;

    /** Answers each exchange with a new ingest token. */
    const mockNumberedExchange = () => {
      let exchangeCount = 0;

      return vi.fn(async (_url: string, _init: RequestInit) => {
        exchangeCount += 1;
        const token = `token-${exchangeCount}`;

        return {
          ok: true,
          json: async () => ({ data: { token, expiresIn: 3600 } }),
        };
      });
    };

    const createManager = (getDeviceSignature?: () => string | undefined) =>
      createPublicTokenManager({
        backendURL: BACKEND_URL,
        clientId: CLIENT_ID,
        getDeviceSignature,
      });

    const readBody = (fetchMock: ReturnType<typeof mockNumberedExchange>) =>
      JSON.parse(String(fetchMock.mock.calls.at(-1)?.[1].body));

    it('replaces the anonymous token by one of the user', async () => {
      const fetchMock = mockNumberedExchange();
      vi.stubGlobal('fetch', fetchMock);
      const manager = createManager();
      manager.prime();
      await flushMicrotasks();

      manager.identify({ token: createUserToken('alice') });
      expect(manager.getToken()).toBeUndefined();
      expect(manager.getPendingIdentification()).not.toBeNull();
      await flushMicrotasks();

      expect(manager.getToken()).toBe('token-2');
      expect(manager.getPendingIdentification()).toBeNull();
      expect(readBody(fetchMock).userToken).toBe(createUserToken('alice'));
    });

    it('keeps the token of the same user on the next page', async () => {
      const fetchMock = mockNumberedExchange();
      vi.stubGlobal('fetch', fetchMock);

      for (let page = 0; page < 2; page += 1) {
        const manager = createManager();
        manager.identify({ token: createUserToken('alice') });
        await flushMicrotasks();
        expect(manager.getToken()).toBe('token-1');
      }

      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('drops the token of the user on sign-out', async () => {
      const fetchMock = mockNumberedExchange();
      vi.stubGlobal('fetch', fetchMock);
      const manager = createManager();
      manager.identify({ token: createUserToken('alice') });
      await flushMicrotasks();

      manager.identify(null);
      expect(manager.getToken()).toBeUndefined();
      await flushMicrotasks();

      expect(manager.getToken()).toBe('token-2');
      expect(readBody(fetchMock)).toEqual({ clientId: CLIENT_ID });
    });

    it('ignores the answer for a user replaced meanwhile', async () => {
      const fetchMock = mockNumberedExchange();
      vi.stubGlobal('fetch', fetchMock);
      const manager = createManager();
      manager.identify({ token: createUserToken('alice') });
      manager.identify({ token: createUserToken('bob') });
      await flushMicrotasks();

      expect(readBody(fetchMock).userToken).toBe(createUserToken('bob'));
      expect(manager.getToken()).toBe('token-2');
    });

    it('renews the token only when the attributes change', async () => {
      const fetchMock = mockNumberedExchange();
      vi.stubGlobal('fetch', fetchMock);
      const manager = createManager();
      const token = createUserToken('alice');

      for (const age of [34, 34, 35]) {
        manager.identify({ token, session: { age } });
        await flushMicrotasks();
      }

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(readBody(fetchMock).session).toEqual({ age: 35 });
    });

    it('renews the token when the signature becomes readable or not', async () => {
      const fetchMock = mockNumberedExchange();
      vi.stubGlobal('fetch', fetchMock);
      let deviceSignature: string | undefined;
      const manager = createManager(() => deviceSignature);
      manager.prime();
      await flushMicrotasks();
      expect(readBody(fetchMock)).toEqual({ clientId: CLIENT_ID });

      deviceSignature = 'traits';
      manager.prime();
      await flushMicrotasks();
      expect(readBody(fetchMock).deviceSignature).toBe('traits');

      deviceSignature = undefined;
      expect(manager.getToken()).toBeUndefined();
    });
  });
});
