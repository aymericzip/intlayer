import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import { translatable } from '../schema/metadata';
import { pushDatabaseTables } from './pushDatabaseTables';

vi.mock('@intlayer/config/built', () => ({ auth: {}, studio: {} }));
vi.mock('@intlayer/config/secrets', () => ({
  getClientSecret: () => undefined,
}));

const internationalization = { locales: ['en', 'fr'] as never[] };

/** `fetch` answering every request with the backend envelope of `data`. */
const createFetch = (data: unknown) =>
  vi.fn<typeof fetch>(
    async () =>
      new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
  );

describe('pushDatabaseTables', () => {
  it('sends the prepared tables to PUT /api/database/schemas', async () => {
    const report = { table: 'item', classification: 'created', changes: [] };
    const fetchMock = createFetch({ reports: [report], applied: true });

    const result = await pushDatabaseTables({
      configuration: {
        internationalization,
        schemas: {
          item: z.object({ title: translatable(z.string().max(80)) }),
        },
        database: { tables: { item: {} } },
      },
      dryRun: true,
      backendURL: 'https://api.example.com/',
      sessionToken: 'session-token',
      fetch: fetchMock,
    });

    expect(result).toEqual({ applied: true, reports: [report], issues: [] });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    const body = JSON.parse(String(init?.body));

    expect(url).toBe('https://api.example.com/api/database/schemas');
    expect(init?.method).toBe('PUT');
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      'Bearer session-token'
    );
    expect(body).toEqual(
      expect.objectContaining({ dryRun: true, force: false })
    );
    expect(body.tables.map((table: { name: string }) => table.name)).toEqual([
      'item',
    ]);
  });

  it('sends nothing when a declaration has an error', async () => {
    const fetchMock = createFetch(null);

    const result = await pushDatabaseTables({
      configuration: {
        internationalization,
        schemas: {},
        database: { tables: { missing: {} } },
      },
      backendURL: 'https://api.example.com',
      sessionToken: 'session-token',
      fetch: fetchMock,
    });

    expect(result.applied).toBe(false);
    expect(result.issues).toEqual([
      expect.objectContaining({ code: 'TABLE_NOT_IN_SCHEMAS' }),
    ]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
