import { describe, expect, it, vi } from 'bun:test';
import { DatabaseError } from '../core/DatabaseError';
import { createIntlayerAdapter } from './createIntlayerAdapter';

const BACKEND_URL = 'https://back.intlayer.org/';

/** A fetch mock answering each call with the next envelope. */
const createFetchMock = (
  ...responses: { status?: number; body: unknown }[]
) => {
  const fetchMock = vi.fn<typeof fetch>();

  for (const { status = 200, body } of responses) {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(body), { status })
    );
  }

  return fetchMock;
};

/** URL and init of the call at `index`. */
const getCall = (fetchMock: ReturnType<typeof createFetchMock>, index = 0) => {
  const [url, init] = fetchMock.mock.calls[index] ?? [];

  return {
    url: String(url),
    init: init as RequestInit & { headers: Record<string, string> },
  };
};

const wireRecord = {
  _id: 'post_1',
  table: 'blogPost',
  data: { title: 'Bonjour', publishedAt: '2026-12-01T10:00:00.000Z' },
  sourceLocale: 'fr',
  schemaVersion: 1,
  schemaValid: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-02T10:00:00.000Z',
  included: {
    author: {
      kind: 'one',
      record: {
        _id: 'author_1',
        table: 'author',
        data: { name: 'Ada', bornAt: '1815-12-10T00:00:00.000Z' },
        sourceLocale: 'fr',
        schemaVersion: 1,
        schemaValid: true,
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
    },
  },
};

describe('createIntlayerAdapter (server)', () => {
  it('reads a record with its options in the query string and revives dates', async () => {
    const fetchMock = createFetchMock({
      body: {
        success: true,
        data: {
          record: wireRecord,
          dateFields: { blogPost: ['publishedAt'], author: ['bornAt'] },
        },
      },
    });
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'server',
      getAuthorizationHeaders: () => ({ Authorization: 'Bearer token' }),
      getSchemaHash: () => 'sha256:abc',
      fetch: fetchMock,
    });

    const record = await adapter.getRecord('blogPost', 'post_1', {
      locale: 'fr' as never,
      include: { author: true },
      variant: ['short_title', 'default'],
    });

    const { url, init } = getCall(fetchMock);
    const parsedUrl = new URL(url);

    expect(parsedUrl.pathname).toBe('/api/database/blogPost/records/post_1');
    expect(parsedUrl.searchParams.get('locale')).toBe('fr');
    expect(JSON.parse(parsedUrl.searchParams.get('include') ?? '')).toEqual({
      author: true,
    });
    expect(JSON.parse(parsedUrl.searchParams.get('variant') ?? '')).toEqual([
      'short_title',
      'default',
    ]);
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('omit');
    expect(init.headers).toEqual({
      Authorization: 'Bearer token',
      'x-intlayer-schema-hash': 'sha256:abc',
    });

    expect(record?.data.publishedAt).toEqual(
      new Date('2026-12-01T10:00:00.000Z')
    );
    expect(record?.updatedAt).toEqual(new Date('2026-12-02T10:00:00.000Z'));
    expect(record?.included?.author).toEqual({
      kind: 'one',
      record: expect.objectContaining({
        data: { name: 'Ada', bornAt: new Date('1815-12-10T00:00:00.000Z') },
      }),
    });
  });

  it('returns null for a missing record', async () => {
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'server',
      getAuthorizationHeaders: () => ({}),
      fetch: createFetchMock({
        status: 404,
        body: {
          success: false,
          error: {
            code: 'RECORD_NOT_FOUND',
            title: 'Not found',
            message: 'Not found',
          },
        },
      }),
    });

    expect(await adapter.getRecord('blogPost', 'missing', {})).toBeNull();
  });

  it('sends writes as JSON and lists with POST', async () => {
    const fetchMock = createFetchMock(
      { body: { success: true, data: { ids: ['post_1'] } } },
      { body: { success: true, data: { records: [], cursor: null } } },
      { body: { success: true, data: { deleted: 3 } } }
    );
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'server',
      getAuthorizationHeaders: () => ({}),
      fetch: fetchMock,
    });

    expect(
      await adapter.insertRecords('blogPost', [{ title: 'Bonjour' }], {
        locale: 'fr' as never,
      })
    ).toEqual(['post_1']);
    await adapter.queryRecords('blogPost', { where: { price: { lt: 10 } } });
    expect(await adapter.deleteRecords('blogPost', ['a', 'b', 'c'])).toBe(3);

    const insertCall = getCall(fetchMock, 0);
    expect(insertCall.init.method).toBe('POST');
    expect(insertCall.init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(String(insertCall.init.body))).toEqual({
      records: [{ title: 'Bonjour' }],
      options: { locale: 'fr' },
    });
    expect(getCall(fetchMock, 1).url).toBe(
      'https://back.intlayer.org/api/database/blogPost/records/query'
    );
    expect(getCall(fetchMock, 2).url).toBe(
      'https://back.intlayer.org/api/database/blogPost/records/delete'
    );
  });

  it('addresses an object variant by its hash', async () => {
    const fetchMock = createFetchMock({
      body: { success: true, data: { deleted: true } },
    });
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'server',
      getAuthorizationHeaders: () => ({}),
      fetch: fetchMock,
    });

    await adapter.deleteVariant('item', 'item_1', { tenant: 'school1' });

    expect(getCall(fetchMock).url).toMatch(
      /\/api\/database\/item\/records\/item_1\/variants\/sha256%3A[0-9a-f]{64}$/
    );
  });

  it('refreshes the token once on a 401', async () => {
    const fetchMock = createFetchMock(
      { status: 401, body: { success: false } },
      { body: { success: true, data: { ids: ['x'] } } }
    );
    const onAuthenticationError = vi.fn(async () => undefined);
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'server',
      getAuthorizationHeaders: () => ({}),
      onAuthenticationError,
      fetch: fetchMock,
    });

    expect(await adapter.insertRecords('item', [{}], {})).toEqual(['x']);
    expect(onAuthenticationError).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    [409, { code: 'SCHEMA_MISMATCH' }, 'SCHEMA_MISMATCH'],
    [413, { code: 'PLAN_STORAGE_LIMIT_REACHED' }, 'STORAGE_LIMIT_REACHED'],
    [412, undefined, 'RECORD_MODIFIED'],
    [500, { code: 'INTERNAL' }, 'BACKEND_ERROR'],
  ])('maps a %i response to a DatabaseError', async (status, error, code) => {
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'server',
      getAuthorizationHeaders: () => ({}),
      fetch: createFetchMock({ status, body: { success: false, error } }),
    });

    await expect(
      adapter.updateRecord('item', 'item_1', {}, {})
    ).rejects.toMatchObject({
      name: 'DatabaseError',
      code,
      details: expect.objectContaining({ status }),
    });
  });
});

describe('createIntlayerAdapter (public)', () => {
  it('reads through the public routes', async () => {
    const fetchMock = createFetchMock({
      body: { success: true, data: { records: [wireRecord], cursor: 'next' } },
    });
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'public',
      getAuthorizationHeaders: () => ({ Authorization: 'Bearer public' }),
      fetch: fetchMock,
    });

    const page = await adapter.queryRecords('blogPost', { limit: 10 });
    const parsedUrl = new URL(getCall(fetchMock).url);

    expect(parsedUrl.pathname).toBe('/api/public/database/blogPost/records');
    expect(JSON.parse(parsedUrl.searchParams.get('query') ?? '')).toEqual({
      limit: 10,
    });
    expect(page.cursor).toBe('next');
  });

  it('refuses writes before any request', async () => {
    const fetchMock = createFetchMock();
    const adapter = createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'public',
      getAuthorizationHeaders: () => ({}),
      fetch: fetchMock,
    });

    await expect(
      adapter.insertRecords('item', [{}], {})
    ).rejects.toBeInstanceOf(DatabaseError);
    await expect(adapter.runBatch([])).rejects.toMatchObject({
      code: 'SERVER_ONLY',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('createIntlayerAdapter (end user)', () => {
  const createEndUserAdapter = (
    fetchMock: ReturnType<typeof createFetchMock>
  ) =>
    createIntlayerAdapter({
      backendURL: BACKEND_URL,
      access: 'endUser',
      getAuthorizationHeaders: () => ({
        Authorization: 'Bearer public',
        'X-Intlayer-User-Token': 'user-jwt',
      }),
      fetch: fetchMock,
    });

  it('writes records and batches through the public routes, with both tokens', async () => {
    const fetchMock = createFetchMock(
      { body: { success: true, data: { ids: ['restaurant_1'] } } },
      { body: { success: true, data: { results: [] } } }
    );
    const adapter = createEndUserAdapter(fetchMock);

    expect(
      await adapter.insertRecords('restaurant', [{ name: 'Casa' }], {})
    ).toEqual(['restaurant_1']);
    await adapter.runBatch([]);

    const insertCall = getCall(fetchMock, 0);

    expect(new URL(insertCall.url).pathname).toBe(
      '/api/public/database/restaurant/records'
    );
    expect(insertCall.init.headers).toMatchObject({
      Authorization: 'Bearer public',
      'X-Intlayer-User-Token': 'user-jwt',
    });
    expect(new URL(getCall(fetchMock, 1).url).pathname).toBe(
      '/api/public/database/batch'
    );
  });

  it('keeps variants and grouped deletions on the server', async () => {
    const fetchMock = createFetchMock();
    const adapter = createEndUserAdapter(fetchMock);

    await expect(
      adapter.upsertVariant('restaurant', 'restaurant_1', 'short', {}, {})
    ).rejects.toMatchObject({ code: 'SERVER_ONLY' });
    await expect(
      adapter.listVariants('restaurant', 'restaurant_1')
    ).rejects.toMatchObject({ code: 'SERVER_ONLY' });
    await expect(
      adapter.deleteRecords('restaurant', ['restaurant_1', 'restaurant_2'])
    ).rejects.toMatchObject({ code: 'SERVER_ONLY' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
