import { describe, expect, it } from 'bun:test';
import { z } from 'zod/mini';
import { databaseContract, RESERVED_TABLE_NAMES } from './database';
import { buildRouteURL } from './defineRoute';

const { routes } = databaseContract;

/** A record as `@intlayer/db` decodes it (`WireRecord`). */
const wireRecord = {
  _id: 'record-1',
  table: 'blogPost',
  data: { title: { en: 'Hello', fr: 'Bonjour' }, views: 3 },
  sourceLocale: 'en',
  translations: {
    title: {
      fr: { status: 'auto', sourceHash: 'abc', updatedAt: '2026-12-14' },
    },
  },
  schemaVersion: 2,
  schemaValid: true,
  createdAt: '2026-12-14T10:00:00.000Z',
  updatedAt: '2026-12-14T10:00:00.000Z',
  createdBy: { kind: 'user', id: 'user-1' },
};

describe('databaseContract', () => {
  it('builds the record paths the SDK requests', () => {
    const backendURL = 'https://back.example.org';

    expect(
      buildRouteURL(backendURL, databaseContract, routes.queryRecords, {
        table: 'blogPost',
      })
    ).toBe('https://back.example.org/api/database/blogPost/records/query');
    expect(
      buildRouteURL(backendURL, databaseContract, routes.promoteRecordVariant, {
        table: 'blogPost',
        recordId: 'record-1',
        variantKey: 'sha256:00ff',
      })
    ).toBe(
      'https://back.example.org/api/database/blogPost/records/record-1/variants/sha256%3A00ff/promote'
    );
  });

  it('accepts a record as the SDK decodes it', () => {
    const result = z.safeParse(routes.getRecord.schemas.response[200], {
      success: true,
      status: 200,
      data: { record: wireRecord, dateFields: { blogPost: ['publishedAt'] } },
    });

    expect(result.success).toBe(true);
  });

  it('refuses a translation status the spec does not define', () => {
    const result = z.safeParse(routes.getRecord.schemas.response[200], {
      success: true,
      status: 200,
      data: {
        record: {
          ...wireRecord,
          translations: {
            title: { fr: { status: 'done', updatedAt: '2026-12-14' } },
          },
        },
        dateFields: {},
      },
    });

    expect(result.success).toBe(false);
  });

  it('caps the page size at 100', () => {
    expect(
      z.safeParse(routes.queryRecords.schemas.body, { limit: 101 }).success
    ).toBe(false);
    expect(
      z.safeParse(routes.queryRecords.schemas.body, { limit: 100 }).success
    ).toBe(true);
  });

  it('refuses a batch operation of unknown type', () => {
    const result = z.safeParse(routes.runBatch.schemas.body, {
      operations: [{ type: 'truncate', table: 'blogPost' }],
    });

    expect(result.success).toBe(false);
  });

  it('reserves the static segments matched before a table name', () => {
    const staticSegments = new Set(
      Object.values(routes)
        .map((route) => route.path.split('/')[1])
        .filter((segment): segment is string =>
          Boolean(segment && !segment.startsWith(':'))
        )
    );

    expect([...staticSegments].sort()).toEqual(
      [...RESERVED_TABLE_NAMES].sort()
    );
  });
});

it('preserves independent filter and sort locales in a record query', () => {
  const query = { filterLocale: 'fr', sortLocale: 'en' };
  expect(z.parse(routes.queryRecords.schemas.body, query)).toEqual(query);
});
