import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { getTestTableContext } from '@services/database/databaseTestFixtures';
import type { TableContext } from '@services/database/tableContext';
import { signPublicBrowserToken } from '@utils/crypto/publicBrowserToken';
import Fastify, { type FastifyInstance } from 'fastify';
import { Types } from 'mongoose';
import { publicDatabaseRoute, publicDatabaseRouter } from './database.routes';

const state = vi.hoisted(() => ({
  publicRead: false as unknown,
  owner: null as unknown,
  listCalls: [] as Record<string, unknown>[],
}));

/** Stored record returned by the mocked writes, with its authors. */
const writtenRecord = {
  _id: 'record-1',
  table: 'post',
  data: { title: 'Hello', slug: 'subject-1' },
  sourceLocale: 'en',
  translations: {},
  schemaVersion: 1,
  schemaValid: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  createdBy: { kind: 'user', id: 'secret-user' },
  updatedBy: { kind: 'endUser', id: 'subject-1' },
};

vi.mock('@utils/auth/endUserToken', () => ({
  readEndUserToken: (headers: Record<string, unknown>) =>
    headers['x-intlayer-user-token'],
  endUserTokenVerifier: {
    verify: async () => ({
      status: 'verified',
      endUser: { subject: 'subject-1' },
    }),
  },
}));

/** Table `post` with the access rules of the test. */
const createPostContext = (): TableContext => {
  const context = getTestTableContext('post');

  return {
    ...context,
    definition: {
      ...context.definition,
      options: {
        ...context.definition.options,
        publicRead: state.publicRead as never,
        owner: state.owner as never,
      },
    },
  };
};

const projectId = new Types.ObjectId();
const organizationId = new Types.ObjectId();

vi.mock('@schemas/databaseAccess.schema', () => ({
  DatabasePublicTokenModel: {
    findOne: ({ token }: { token: string }) => ({
      lean: async () =>
        token === 'ildb_valid' ? { projectId, environmentId: null } : null,
    }),
  },
  DatabaseAuthModel: { findOne: () => ({ lean: async () => null }) },
}));

vi.mock('@services/project.service', () => ({
  getProjectById: async () => ({
    organizationId,
    configuration: {
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    },
  }),
}));

vi.mock('@services/organization.service', () => ({
  getOrganizationById: async () => ({ plan: null }),
}));

vi.mock('@services/database/databaseTable.service', () => ({
  createTableResolver: () => async (table: string) => {
    const context = createPostContext();

    return table === 'author'
      ? {
          ...context,
          definition: { ...context.definition, name: 'author' },
          dateFields: ['bornAt'],
        }
      : context;
  },
}));

vi.mock('@services/database/databaseRecord.service', () => ({
  findRecordForWrite: async () => ({
    context: createPostContext(),
    record: { data: writtenRecord.data, updatedAt: new Date(0) },
  }),
  updateRecord: async () => writtenRecord,
  runBatch: async () => ({
    results: [{ type: 'update', record: writtenRecord }],
    tables: [getTestTableContext('post')],
  }),
  listRecords: vi.fn(async (_context: unknown, _table: string, query) => {
    state.listCalls.push(query);

    return {
      records: [
        {
          _id: 'record-1',
          table: 'post',
          data: { title: 'Hello', slug: 'hello', views: 12 },
          sourceLocale: 'en',
          translations: {},
          schemaVersion: 1,
          schemaValid: true,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
          createdBy: { kind: 'user', id: 'secret-user' },
        },
      ],
      cursor: null,
    };
  }),
}));

describe('public database routes', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    state.publicRead = {
      fields: ['title', 'slug'],
      where: { views: { gte: 0 } },
    };
    state.owner = null;
    state.listCalls = [];
    app = Fastify();
    await app.register(publicDatabaseRouter, { prefix: publicDatabaseRoute });
  });

  afterEach(async () => {
    await app.close();
  });

  const list = (query?: object, token = 'ildb_valid') =>
    app.inject({
      method: 'GET',
      url: `/api/public/database/post/records${
        query ? `?query=${encodeURIComponent(JSON.stringify(query))}` : ''
      }`,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });

  it('answers 401 without a known public token', async () => {
    expect((await list(undefined, '')).statusCode).toBe(401);
    expect((await list(undefined, 'ildb_unknown')).statusCode).toBe(401);
  });

  describe('with the browser token of the clientId', () => {
    const initialSecret = process.env.BETTER_AUTH_SECRET;

    beforeEach(() => {
      process.env.BETTER_AUTH_SECRET = 'test-secret';
    });

    afterEach(() => {
      if (initialSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
      else process.env.BETTER_AUTH_SECRET = initialSecret;
    });

    it('reads the public tables, within the same rules', async () => {
      const { token } = signPublicBrowserToken(String(projectId));
      const response = await list(undefined, token);

      expect(response.statusCode).toBe(200);
      expect(response.json().data.records[0].data).toEqual({
        title: 'Hello',
        slug: 'hello',
      });

      state.publicRead = false;

      expect((await list(undefined, token)).statusCode).toBe(403);
    });

    it('answers 401 without the database scope or with a forged token', async () => {
      const { token } = signPublicBrowserToken(String(projectId), [
        'dictionary:read',
      ]);
      const valid = signPublicBrowserToken(String(projectId)).token;

      expect((await list(undefined, token)).statusCode).toBe(401);
      expect(
        (await list(undefined, `${valid.slice(0, -6)}AAAAAA`)).statusCode
      ).toBe(401);
    });
  });

  it('returns the public fields only, without authors', async () => {
    const response = await list();
    const [record] = response.json().data.records;

    expect(response.statusCode).toBe(200);
    expect(record.data).toEqual({ title: 'Hello', slug: 'hello' });
    expect(record).not.toHaveProperty('createdBy');
    expect(record).not.toHaveProperty('translations');
    // The public filter is applied by the database query
    expect(state.listCalls[0]?.accessFilter).toBeTruthy();
  });

  it('lists the date fields of the included tables', async () => {
    state.publicRead = {};

    const response = await list({ include: { author: true } });

    expect(response.json().data.dateFields).toEqual({
      post: ['publishedAt'],
      author: ['bornAt'],
    });
  });

  it('refuses a filter on a hidden field', async () => {
    const response = await list({ where: { views: { gt: 10 } } });

    expect(response.statusCode).toBe(400);
  });

  it('never sends the authors of a record an end user wrote', async () => {
    state.owner = {
      field: 'slug',
      allow: ['update'],
      writableFields: ['title'],
    };

    const headers = {
      authorization: 'Bearer ildb_valid',
      'x-intlayer-user-token': 'token',
    };
    const updated = await app.inject({
      method: 'PATCH',
      url: '/api/public/database/post/records/record-1',
      headers,
      payload: { patch: { title: 'Hello' } },
    });
    const batch = await app.inject({
      method: 'POST',
      url: '/api/public/database/batch',
      headers,
      payload: {
        operations: [
          {
            type: 'update',
            table: 'post',
            recordId: 'record-1',
            patch: { title: 'Hello' },
          },
        ],
      },
    });

    for (const record of [
      updated.json().data.record,
      batch.json().data.results[0].record,
    ]) {
      expect(record.data.title).toBe('Hello');
      expect(record).not.toHaveProperty('createdBy');
      expect(record).not.toHaveProperty('updatedBy');
    }
  });

  it('refuses a table that is not public', async () => {
    state.publicRead = false;

    expect((await list()).statusCode).toBe(403);
  });
});
