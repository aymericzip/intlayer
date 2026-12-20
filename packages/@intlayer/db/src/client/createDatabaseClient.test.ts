import { describe, expect, it, vi } from 'bun:test';
import { z } from 'zod';
import type { DataAdapter, StoredRecord } from '../core/adapter';
import { DatabaseError } from '../core/DatabaseError';
import type { Id } from '../core/ids';
import { translatable } from '../schema/metadata';
import { createBrowserDatabaseClient } from './createBrowserDatabaseClient';
import { createDatabaseClient } from './createDatabaseClient';
import { createEndUserAuth } from './createEndUserAuth';
import { createWriteValidator } from './createWriteValidator';
import { createDefaultVariantResolver } from './resolveDefaultVariant';

const tableFlagVariants = vi.hoisted(
  () => ({ current: {} }) as { current: Record<string, string> }
);

vi.mock('@intlayer/core/flags', () => ({
  getVisitorTableFlagVariant: (table: string) =>
    tableFlagVariants.current[table],
}));

const createdAt = new Date('2026-12-01T00:00:00.000Z');

/** Stored record of a table. */
const storedRecord = (
  table: string,
  recordId: string,
  data: StoredRecord['data'],
  extra: Partial<StoredRecord> = {}
): StoredRecord => ({
  _id: recordId,
  table,
  data,
  sourceLocale: 'fr' as never,
  schemaVersion: 1,
  schemaValid: true,
  createdAt,
  updatedAt: createdAt,
  ...extra,
});

/** Adapter whose every method is a mock. */
const createAdapterMock = (): DataAdapter & {
  [Method in keyof DataAdapter]: DataAdapter[Method] extends (
    ...args: infer Arguments
  ) => infer Result
    ? ReturnType<typeof vi.fn<(...args: Arguments) => Result>>
    : DataAdapter[Method];
} =>
  ({
    name: 'mock',
    capabilities: {} as DataAdapter['capabilities'],
    getRecord: vi.fn(),
    queryRecords: vi.fn(),
    insertRecords: vi.fn(),
    updateRecord: vi.fn(),
    deleteRecords: vi.fn(),
    runBatch: vi.fn(),
    listVariants: vi.fn(),
    upsertVariant: vi.fn(),
    deleteVariant: vi.fn(),
    promoteVariant: vi.fn(),
  }) as never;

describe('createDatabaseClient', () => {
  it('flattens records: system fields, data, translation status and relations', async () => {
    const adapter = createAdapterMock();

    adapter.getRecord.mockResolvedValue(
      storedRecord(
        'blogPost',
        'post_1',
        { title: 'Bonjour', authorId: 'author_1' },
        {
          variant: null,
          translationStatuses: { title: 'source' },
          included: {
            author: {
              kind: 'one',
              record: storedRecord('author', 'author_1', { name: 'Ada' }),
            },
            tags: {
              kind: 'many',
              records: [storedRecord('tag', 'tag_1', { label: 'news' })],
            },
            comments: { kind: 'page', records: [], cursor: 'next' },
            likes: { kind: 'count', count: 4 },
          },
        }
      )
    );

    const db = createDatabaseClient({
      adapter,
      getDefaultVariant: () => undefined,
    });
    const post = await db.blogPost?.get('post_1' as Id<string>, {
      locale: 'fr' as never,
    });

    expect(post).toEqual({
      _id: 'post_1',
      _createdAt: createdAt,
      _updatedAt: createdAt,
      _variant: null,
      title: 'Bonjour',
      authorId: 'author_1',
      _translation: { title: 'source' },
      author: {
        _id: 'author_1',
        _createdAt: createdAt,
        _updatedAt: createdAt,
        name: 'Ada',
      },
      tags: [
        {
          _id: 'tag_1',
          _createdAt: createdAt,
          _updatedAt: createdAt,
          label: 'news',
        },
      ],
      comments: { items: [], cursor: 'next' },
      likes: { count: 4 },
    });
  });

  it('applies the default variant of createDB, replaced by the variant of a call', async () => {
    const adapter = createAdapterMock();

    adapter.queryRecords.mockResolvedValue({ records: [], cursor: null });

    const db = createDatabaseClient({
      adapter,
      getDefaultVariant: createDefaultVariantResolver({
        item: 'school1',
        default: 'base',
      }),
    });

    await db.item?.list({ cursor: null, limit: 10 });
    await db.item?.list({ variant: 'short_title' });
    await db.author?.list();

    expect(adapter.queryRecords.mock.calls).toEqual([
      ['item', { limit: 10, variant: 'school1' }],
      ['item', { variant: 'short_title' }],
      ['author', { variant: 'base' }],
    ]);
  });

  it('reads the variant of the flag driving a table, before the default variant', async () => {
    const adapter = createAdapterMock();

    adapter.queryRecords.mockResolvedValue({ records: [], cursor: null });
    tableFlagVariants.current = { item: 'urgent', author: 'urgent' };

    const db = createDatabaseClient({
      adapter,
      getDefaultVariant: createDefaultVariantResolver({ author: 'base' }),
    });

    await db.item?.list();
    await db.author?.list();
    await db.item?.list({ variant: 'short_title' });
    await db.tag?.list();

    tableFlagVariants.current = {};

    expect(adapter.queryRecords.mock.calls).toEqual([
      ['item', { variant: 'urgent' }],
      ['author', { variant: ['urgent', 'base'] }],
      ['item', { variant: 'short_title' }],
      ['tag', {}],
    ]);
  });

  it('is not a thenable and caches table clients', async () => {
    const db = createDatabaseClient({
      adapter: createAdapterMock(),
      getDefaultVariant: () => undefined,
    });

    expect((db as unknown as { then?: unknown }).then).toBeUndefined();
    expect(db.item).toBe(db.item);
    expect(await Promise.resolve(db)).toBe(db);
  });

  it('runs a batch with id placeholders of the same batch', async () => {
    const adapter = createAdapterMock();

    adapter.runBatch.mockResolvedValue({
      results: [
        { type: 'insert', id: 'author_1' },
        { type: 'insert', id: 'post_1' },
        { type: 'delete', deleted: 1 },
      ],
    });

    const db = createDatabaseClient({
      adapter,
      getDefaultVariant: () => undefined,
    });
    const authorInsert = db.author!.insertOperation({ name: 'Ada' });
    const results = await db.batch([
      authorInsert,
      db.blogPost!.insertOperation(
        { title: 'Bonjour', authorId: authorInsert.id },
        { locale: 'fr' as never }
      ),
      db.tag!.deleteOperation('tag_1' as Id<string>),
    ]);

    const [operations] = adapter.runBatch.mock.calls[0] ?? [];

    expect(authorInsert.id).toMatch(/^intlayer:insert:/);
    expect(operations?.[1]).toEqual({
      type: 'insert',
      table: 'blogPost',
      operationId: expect.any(String),
      data: { title: 'Bonjour', authorId: authorInsert.id },
      options: { locale: 'fr' },
    });
    const authorPayload = operations?.[0] as
      | { operationId: string }
      | undefined;

    expect(`intlayer:insert:${authorPayload?.operationId}`).toBe(
      authorInsert.id
    );
    expect(results).toEqual([
      { type: 'insert', id: 'author_1' },
      { type: 'insert', id: 'post_1' },
      { type: 'delete', deleted: true },
    ]);
  });

  it('refuses operations it did not build', async () => {
    const db = createDatabaseClient({
      adapter: createAdapterMock(),
      getDefaultVariant: () => undefined,
    });

    await expect(
      db.batch([{ type: 'delete', table: 'item' }])
    ).rejects.toMatchObject({ code: 'INVALID_ARGUMENTS' });
  });

  it('normalizes untrusted ids', () => {
    const db = createDatabaseClient({
      adapter: createAdapterMock(),
      getDefaultVariant: () => undefined,
    });

    expect(db.item!.normalizeId('65f1c0a2b3c4d5e6f7a8b9c0')).toBe(
      '65f1c0a2b3c4d5e6f7a8b9c0'
    );
    expect(db.item!.normalizeId('../etc/passwd')).toBeNull();
    expect(db.item!.normalizeId(42)).toBeNull();
  });
});

describe('createBrowserDatabaseClient', () => {
  it('raises SERVER_ONLY for every write in the browser, without any request', async () => {
    const adapter = createAdapterMock();
    const db = createBrowserDatabaseClient({
      adapter,
      getDefaultVariant: () => undefined,
    });

    await expect(db.item!.insert({ title: 'x' })).rejects.toMatchObject({
      code: 'SERVER_ONLY',
      details: { table: 'item', operation: 'insert' },
    });
    await expect(
      db.item!.delete('item_1' as Id<string>)
    ).rejects.toBeInstanceOf(DatabaseError);
    expect(() => db.item!.insertOperation({})).toThrow(DatabaseError);
    await expect(db.batch([])).rejects.toMatchObject({ code: 'SERVER_ONLY' });
    expect(adapter.insertRecords).not.toHaveBeenCalled();
  });

  it('writes through createEndUserAuth, loading the write path on first write', async () => {
    const adapter = createAdapterMock();
    const getToken = vi.fn(() => null);
    const db = createBrowserDatabaseClient({
      adapter,
      getDefaultVariant: () => undefined,
      writeMethods: createEndUserAuth({ getToken }).createWriteMethods(() => ({
        adapter,
        getDefaultVariant: () => undefined,
      })),
    });

    // Operation builders stay synchronous
    const operation = db.item!.insertOperation({ title: 'x' });

    expect(operation).toMatchObject({ type: 'insert', table: 'item' });

    adapter.insertRecords.mockResolvedValueOnce(['item_1']);
    adapter.runBatch.mockResolvedValueOnce({
      results: [{ type: 'insert', id: 'item_2' }],
    });

    expect(await db.item!.insert({ title: 'x' })).toBe('item_1');
    expect(await db.batch([operation])).toEqual([
      { type: 'insert', id: 'item_2' },
    ]);
    expect(adapter.runBatch).toHaveBeenCalledWith([
      expect.objectContaining({ type: 'insert', table: 'item' }),
    ]);
  });

  it('keeps variants SERVER_ONLY, even for an end user', async () => {
    const adapter = createAdapterMock();
    const db = createBrowserDatabaseClient({
      adapter,
      getDefaultVariant: () => undefined,
      writeMethods: createEndUserAuth({
        getToken: () => null,
      }).createWriteMethods(() => ({
        adapter,
        getDefaultVariant: () => undefined,
      })),
    });

    await expect(
      db.item!.upsertVariant('item_1' as Id<string>, 'short' as never, {})
    ).rejects.toMatchObject({ code: 'SERVER_ONLY' });
    expect(adapter.upsertVariant).not.toHaveBeenCalled();
  });

  it('reads like the server client', async () => {
    const adapter = createAdapterMock();

    adapter.queryRecords.mockResolvedValue({
      records: [storedRecord('item', 'item_1', { title: 'Crous' })],
      cursor: null,
    });

    const db = createBrowserDatabaseClient({
      adapter,
      getDefaultVariant: () => 'school1',
    });

    expect(await db.item!.list({ locale: 'fr' as never })).toEqual({
      items: [
        {
          _id: 'item_1',
          _createdAt: createdAt,
          _updatedAt: createdAt,
          title: 'Crous',
        },
      ],
      cursor: null,
    });
    expect(adapter.queryRecords).toHaveBeenCalledWith('item', {
      locale: 'fr',
      variant: 'school1',
    });
    expect((db as unknown as { then?: unknown }).then).toBeUndefined();
    expect((db.item as unknown as { then?: unknown }).then).toBeUndefined();
  });
});

describe('createWriteValidator', () => {
  const validateWrite = createWriteValidator({
    item: z.object({
      title: translatable(z.string().max(5)),
      price: z.number().nonnegative(),
      slug: z.string().transform((value) => value.toLowerCase()),
      status: z.enum(['draft', 'live']).default('draft'),
    }),
  });

  it('validates locale by locale and keeps the map', async () => {
    expect(
      await validateWrite(
        'item',
        { title: { fr: 'Crous', en: 'Mess' }, price: 1, slug: 'CROUS' },
        'insert'
      )
    ).toEqual({
      title: { fr: 'Crous', en: 'Mess' },
      price: 1,
      slug: 'crous',
      status: 'draft',
    });

    await expect(
      validateWrite(
        'item',
        { title: { fr: 'Crous', en: 'Too long' }, price: 1, slug: 'a' },
        'insert'
      )
    ).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
      details: { field: 'title' },
    });
  });

  it('validates a patch partially, without adding defaults', async () => {
    expect(await validateWrite('item', { price: 2 }, 'update')).toEqual({
      price: 2,
    });
    await expect(
      validateWrite('item', { price: -1 }, 'update')
    ).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
    });
  });

  it('lets unknown tables through, for the backend to judge', async () => {
    expect(await validateWrite('other', { anything: 1 }, 'insert')).toEqual({
      anything: 1,
    });
  });
});
