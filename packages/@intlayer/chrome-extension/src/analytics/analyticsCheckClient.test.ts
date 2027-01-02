import { afterEach, describe, expect, it, vi } from 'bun:test';
import { checkPageAnalytics } from './analyticsCheckClient';

const OPTIONS = {
  projectId: 'one',
  pageUrl: 'https://example.com/account?token=secret',
  backendUrl: 'https://back.example.org',
};

describe('checkPageAnalytics', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('checks the project, sending only the origin of the page', async () => {
    const check = { status: 'working', lastEventAt: null } as const;
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json({ data: check })
    );
    vi.stubGlobal('fetch', fetchMock);

    expect(await checkPageAnalytics(OPTIONS)).toEqual(check);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://back.example.org/api/analytics/setup-check?projectId=one&url=https%3A%2F%2Fexample.com',
    ]);
    expect(fetchMock.mock.calls[0]?.[1]?.credentials).toBe('include');
  });

  it('throws on a refused request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 429 }))
    );

    await expect(checkPageAnalytics(OPTIONS)).rejects.toThrow('429');
  });
});
