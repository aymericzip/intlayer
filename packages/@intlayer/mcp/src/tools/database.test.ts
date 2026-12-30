import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { McpRequestContext } from '../server/requestContext';
import { loadServer } from '../server/server';
import type { ToolResult } from './docs';

const server = loadServer({ isLocal: false });
const request = vi.fn<typeof fetch>();
const target = { table: 'blogPost', recordId: 'post-1' };
const updatedAt = '2026-12-14T10:00:00.000Z';

const callTool = async (
  name: string,
  input: Record<string, unknown>,
  context: McpRequestContext = { accessToken: 'caller-token' }
): Promise<ToolResult> => {
  const { result } = await server.handleMessage(
    {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: `intlayer-database-${name}`, arguments: input },
    },
    context
  );
  return result;
};

const respond = (data: unknown) =>
  request.mockResolvedValueOnce(Response.json({ success: true, data }));

beforeEach(() => {
  vi.stubGlobal('fetch', request);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Intlayer Database tools', () => {
  it.each([true, false])(
    'publishes schemas and annotations (local: %s)',
    async (isLocal) => {
      const { result } = await loadServer({ isLocal }).handleMessage(
        { jsonrpc: '2.0', id: 1, method: 'tools/list' },
        { accessToken: 'clisession_token' }
      );
      const tools = result.tools as {
        name: string;
        inputSchema: {
          required?: string[];
          properties: Record<string, unknown>;
        };
        annotations: { readOnlyHint: boolean; destructiveHint?: boolean };
      }[];
      const databaseTools = tools.filter(({ name }) =>
        name.startsWith('intlayer-database-')
      );
      expect(databaseTools).toHaveLength(9);
      for (const { name, inputSchema, annotations } of databaseTools) {
        expect(inputSchema.properties).toHaveProperty('clientId');
        if (!name.endsWith('list-tables'))
          expect(inputSchema.required).toContain('table');
        if (name.includes('-delete-') || name.endsWith('update-record')) {
          expect(annotations.destructiveHint).toBe(true);
        } else if (name.endsWith('insert-records')) {
          expect(annotations).toMatchObject({
            readOnlyHint: false,
            destructiveHint: false,
          });
        } else {
          expect(annotations.readOnlyHint).toBe(true);
        }
      }
    }
  );

  it('summarizes tables and retrieves the schema on demand', async () => {
    const summary = { name: target.table, status: 'active', recordCount: 1 };
    const table = { ...summary, jsonSchema: { required: ['title'] } };
    respond({ tables: [table] });
    const list = await callTool('list-tables', {});
    expect(JSON.parse(list.content[0]!.text)).toEqual({ tables: [summary] });
    respond({ table });
    const details = await callTool('get-table', { table: target.table });
    expect(JSON.parse(details.content[0]!.text)).toEqual({ table });
    expect(request).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/api\/database\/schemas\/blogPost$/),
      expect.objectContaining({ method: 'GET' })
    );
  });

  it('forwards filters and pagination, keeping access keys out of the query', async () => {
    const query = {
      where: { title: { contains: 'Bonjour' } },
      orderBy: { _updatedAt: 'desc' },
      select: ['title'],
      locale: 'fr',
      limit: 10,
      cursor: 'page-2',
    };
    const page = {
      records: [{ _id: target.recordId, updatedAt }],
      cursor: 'page-3',
    };
    respond({ accessToken: 'key-token' });
    respond(page);
    const result = await callTool(
      'list-records',
      {
        table: target.table,
        clientId: 'id',
        clientSecret: 'secret',
        ...query,
      },
      {}
    );
    expect(JSON.parse(result.content[0]!.text)).toEqual(page);
    const [url, options] = request.mock.calls[1]!;
    expect(url).toMatch(/\/api\/database\/blogPost\/records\/query$/);
    expect(options).toMatchObject({
      method: 'POST',
      headers: { Authorization: 'Bearer key-token' },
    });
    expect(JSON.parse(String(options?.body))).toEqual(query);
  });

  it('encodes read options and uses the current bearer token', async () => {
    respond({ record: { _id: target.recordId, updatedAt } });
    const result = await callTool('get-record', {
      ...target,
      locale: 'fr',
      select: ['slug', 'title'],
      withTranslationStatus: true,
      variant: ['short', 'default'],
      include: { author: true },
    });
    expect(result.isError).toBeUndefined();
    const [url, options] = request.mock.calls[0]!;
    const parsed = new URL(String(url));
    expect(parsed.pathname).toBe('/api/database/blogPost/records/post-1');
    expect(Object.fromEntries(parsed.searchParams)).toEqual({
      locale: 'fr',
      select: 'slug,title',
      withTranslationStatus: 'true',
      variant: '["short","default"]',
      include: '{"author":true}',
    });
    expect(options?.headers).toMatchObject({
      Authorization: 'Bearer caller-token',
    });
  });

  it('inserts records and patches only the requested fields with a concurrency check', async () => {
    const records = [{ title: 'Bonjour' }, { title: 'Salut' }];
    respond({ ids: ['post-1', 'post-2'] });
    const result = await callTool('insert-records', {
      table: target.table,
      records,
      locale: 'fr',
    });
    expect(JSON.parse(result.content[0]!.text)).toEqual({
      ids: ['post-1', 'post-2'],
    });
    const patch = { title: 'Bonsoir' };
    respond({ record: { data: patch } });
    await callTool('update-record', {
      ...target,
      patch,
      locale: 'fr',
      expectedUpdatedAt: updatedAt,
    });
    const [insert, update] = request.mock.calls;
    expect(insert?.[1]?.method).toBe('POST');
    expect(JSON.parse(String(insert?.[1]?.body))).toEqual({
      records,
      options: { locale: 'fr' },
    });
    expect(update?.[0]).toMatch(/\/blogPost\/records\/post-1$/);
    expect(update?.[1]?.method).toBe('PATCH');
    expect(JSON.parse(String(update?.[1]?.body))).toEqual({
      patch,
      options: { locale: 'fr', expectedUpdatedAt: updatedAt },
    });
  });

  it('checks references and uses separate single and admin delete routes', async () => {
    respond({ references: [] });
    await callTool('get-record-references', target);
    expect(request).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/post-1\/references$/),
      expect.objectContaining({ method: 'GET' })
    );
    respond({ deleted: 1 });
    const result = await callTool('delete-record', target);
    expect(JSON.parse(result.content[0]!.text)).toEqual({ deleted: 1 });
    expect(request).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/blogPost\/records\/post-1$/),
      expect.objectContaining({ method: 'DELETE' })
    );
    const ids = ['post-1', 'post-2'];
    respond({ deleted: 2 });
    await callTool('delete-records', { table: target.table, ids });
    expect(request).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/blogPost\/records\/delete$/),
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ ids }) })
    );
  });

  it.each([
    ['list-records', { table: target.table, limit: 101 }],
    ['insert-records', { table: target.table, records: [] }],
    ['update-record', { ...target, patch: {} }],
    ['delete-record', { table: target.table, recordId: '..' }],
    ['delete-records', { table: target.table, ids: [] }],
  ] as const)(
    'rejects invalid arguments for %s before making requests',
    async (name, input) => {
      expect((await callTool(name, input)).isError).toBe(true);
      expect(request).not.toHaveBeenCalled();
    }
  );

  it('never deletes in another environment than the one asked', async () => {
    respond({
      project: { id: 'project', environments: [] },
      environment: { id: 'production', isDefault: true },
    });
    const result = await callTool('delete-record', {
      ...target,
      environmentId: 'other',
    });

    expect(result.isError).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
    expect(String(request.mock.calls[0]?.[0])).toEndWith('/cli-session/me');
  });

  it('refuses an unauthenticated hosted call', async () => {
    const result = await callTool('delete-record', target, {});
    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).toContain('Authorization');
    expect(request).not.toHaveBeenCalled();
  });

  it('surfaces a concurrent edit without retrying', async () => {
    request.mockResolvedValueOnce(
      Response.json({ error: { code: 'RECORD_MODIFIED' } }, { status: 412 })
    );
    const result = await callTool('update-record', {
      ...target,
      patch: { title: 'Hello' },
      expectedUpdatedAt: updatedAt,
    });
    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).toContain('RECORD_MODIFIED');
    expect(request).toHaveBeenCalledTimes(1);
  });
});
