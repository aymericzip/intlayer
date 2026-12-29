import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createLiveDatabaseReads } from './liveDatabaseReads';

const POSTS_URL = '/api/public/database/blogPost/records?limit=10';
const COMMENTS_URL = '/api/public/database/comment/records?limit=10';
const POSTS_WITH_COMMENTS_URL = `/api/public/database/blogPost/records?query=${encodeURIComponent(JSON.stringify({ include: { comments: true } }))}`;

const configuration = {
  auth: { clientId: 'client-id' },
  studio: { backendURL: 'https://backend.example.com/' },
} as unknown as Parameters<typeof createLiveDatabaseReads>[0];

let answer: () => Promise<Response>;
const fetchBackend = vi.fn((_url: string, _init?: RequestInit) => answer());

const createReads = (isConnected = true) => {
  const reads = createLiveDatabaseReads(configuration, {
    publicClient: { getToken: async () => 'project-token' },
    fetch: fetchBackend as unknown as typeof fetch,
  });
  reads.setConnected(isConnected);

  /** Sends a request, `undefined` when the route is not one of the reads. */
  const read = async (
    url: string,
    { method = 'GET', headers = {} }: Partial<IncomingMessage> = {}
  ) => {
    const { promise, resolve } = Promise.withResolvers<string | undefined>();
    const writeHead = vi.fn();
    const isHandled = reads.handleRequest(
      { url, method, headers } as IncomingMessage,
      { writeHead, end: resolve } as unknown as ServerResponse
    );

    if (!isHandled) return undefined;

    const body = await promise;
    const [status, responseHeaders] = writeHead.mock.calls[0] as [
      number,
      Record<string, string>,
    ];

    return { status, headers: responseHeaders, body };
  };

  return { reads, read };
};

describe('createLiveDatabaseReads', () => {
  beforeEach(() => {
    fetchBackend.mockClear();
    answer = async () => new Response('{"success":true}');
  });
  afterEach(() => vi.useRealTimers());

  it('reads once, with the token of the project only', async () => {
    const { read } = createReads();
    const first = await read(POSTS_URL, {
      headers: { authorization: 'Bearer visitor-token' },
    });
    const second = await read(POSTS_URL);

    expect(first).toMatchObject({ status: 200, body: '{"success":true}' });
    expect(first?.headers['X-Intlayer-Database']).toBe('miss');
    expect(second?.headers['X-Intlayer-Database']).toBe('hit');
    expect(fetchBackend).toHaveBeenCalledTimes(1);
    expect(fetchBackend.mock.calls[0]?.[0]).toBe(
      `https://backend.example.com${POSTS_URL}`
    );
    expect(fetchBackend.mock.calls[0]?.[1]?.headers).toEqual({
      Authorization: 'Bearer project-token',
    });
  });

  it('shares the request of simultaneous reads', async () => {
    const { read } = createReads();
    await Promise.all([read(POSTS_URL), read(POSTS_URL), read(POSTS_URL)]);

    expect(fetchBackend).toHaveBeenCalledTimes(1);
  });

  it('drops the reads of a changed table, and those including others', async () => {
    const { reads, read } = createReads();
    const urls = [POSTS_URL, COMMENTS_URL, POSTS_WITH_COMMENTS_URL];
    for (const url of urls) await read(url);

    reads.invalidate(['comment']);

    const markers: unknown[] = [];
    for (const url of urls) {
      markers.push((await read(url))?.headers['X-Intlayer-Database']);
    }
    expect(markers).toEqual(['hit', 'miss', 'miss']);
  });

  it('does not store a read started before a change', async () => {
    const { reads, read } = createReads();
    const { promise, resolve } = Promise.withResolvers<Response>();
    answer = () => promise;
    const pendingRead = read(POSTS_URL);
    await vi.waitFor(() => expect(fetchBackend).toHaveBeenCalledTimes(1));

    reads.invalidate(['blogPost']);
    answer = async () => new Response('new');
    // Asked after the change: never joins the request in progress
    expect((await read(POSTS_URL))?.body).toBe('new');

    resolve(new Response('old'));
    expect((await pendingRead)?.body).toBe('old');
    expect((await read(POSTS_URL))?.body).toBe('new');
  });

  it('caches nothing while the changes of Studio are not received', async () => {
    const { reads, read } = createReads(false);
    await read(POSTS_URL);
    await read(POSTS_URL);
    expect(fetchBackend).toHaveBeenCalledTimes(2);

    reads.setConnected(true);
    await read(POSTS_URL);
    reads.setConnected(false);
    await read(POSTS_URL);
    expect(fetchBackend).toHaveBeenCalledTimes(4);
  });

  it('does not store a refused read', async () => {
    const { read } = createReads();
    answer = async () => new Response('{"success":false}', { status: 403 });

    expect((await read(POSTS_URL))?.status).toBe(403);
    await read(POSTS_URL);
    expect(fetchBackend).toHaveBeenCalledTimes(2);
  });

  it.each([429, 500])(
    'leaves the read to the browser on a %d',
    async (status) => {
      const { read } = createReads();
      answer = async () => new Response('', { status });
      const response = await read(POSTS_URL);

      expect(response?.status).toBe(503);
      expect(response?.headers['X-Intlayer-Database']).toBeUndefined();
    }
  );

  it('stops asking the backend past its share of the rate limit', async () => {
    const { read } = createReads();
    const statuses: (number | undefined)[] = [];

    for (let index = 0; index < 301; index++) {
      statuses.push((await read(`${POSTS_URL}&offset=${index}`))?.status);
    }

    expect(statuses.filter((status) => status === 200)).toHaveLength(300);
    expect(statuses.at(-1)).toBe(503);
  });

  it('serves the public reads only', async () => {
    const { read } = createReads();

    expect(await read(POSTS_URL, { method: 'POST' })).toBeUndefined();
    expect(await read('/api/database/blogPost/records')).toBeUndefined();
    expect(await read('/api/public/database/a/../../x')).toBeUndefined();
  });
});
