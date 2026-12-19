import { afterEach, describe, expect, it, vi } from 'bun:test';
import { getAccount } from './session';

describe('getAccount', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reads the shared session without keeping its token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          user: { name: 'Ada', email: 'ada@example.com' },
          session: { token: 'secret' },
        })
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(getAccount()).resolves.toEqual({
      name: 'Ada',
      email: 'ada@example.com',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://back.intlayer.org/api/auth/get-session',
      {
        credentials: 'include',
        cache: 'no-store',
      }
    );
  });

  it('recognizes a signed-out session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('null')));
    await expect(getAccount()).resolves.toBeNull();
  });

  it('reports backend failures and malformed sessions', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response('', { status: 503 }))
        .mockResolvedValueOnce(new Response('{}'))
    );
    await expect(getAccount()).rejects.toThrow();
    await expect(getAccount()).rejects.toThrow();
  });
});
