import { afterEach, describe, expect, it, vi } from 'bun:test';
import { checkPageAnalytics } from './analyticsCheckClient';

const OPTIONS = {
  pageUrl: 'https://example.com/account?token=secret',
  backendUrl: 'https://back.example.org',
};
const createProject = (id: string) => ({
  id,
  name: id,
  applicationURL: 'https://example.com',
});

/** Answers each request in turn. */
const mockResponses = (...data: unknown[]) => {
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
    Response.json({ data: data.shift() })
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('checkPageAnalytics', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('checks the project of the page, sending only its origin', async () => {
    const check = { status: 'working', lastEventAt: null } as const;
    const fetchMock = mockResponses([createProject('one')], check);

    expect(await checkPageAnalytics(OPTIONS)).toEqual({
      project: createProject('one'),
      check,
    });
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://back.example.org/api/analytics/setup-check/projects?url=https%3A%2F%2Fexample.com',
      'https://back.example.org/api/analytics/setup-check?projectId=one&url=https%3A%2F%2Fexample.com',
    ]);
    expect(fetchMock.mock.calls[0]?.[1]?.credentials).toBe('include');
  });

  it('visits nothing when no project covers the page', async () => {
    const fetchMock = mockResponses([]);

    expect(await checkPageAnalytics(OPTIONS)).toEqual({ project: null });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('tries the next project when the access key is of another one', async () => {
    const check = { status: 'working', lastEventAt: null } as const;
    mockResponses(
      [createProject('one'), createProject('two')],
      { status: 'unknownAccessKey', lastEventAt: null },
      check
    );

    expect(await checkPageAnalytics(OPTIONS)).toEqual({
      project: createProject('two'),
      check,
    });
  });

  it('reports the first project when no key matches', async () => {
    const check = { status: 'unknownAccessKey', lastEventAt: null };
    mockResponses([createProject('one'), createProject('two')], check, check);

    expect(await checkPageAnalytics(OPTIONS)).toMatchObject({
      project: { id: 'one' },
    });
  });

  it('throws on a refused request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 429 }))
    );

    await expect(checkPageAnalytics(OPTIONS)).rejects.toThrow('429');
  });
});
