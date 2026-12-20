import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { getTestTableContext } from '@services/database/databaseTestFixtures';
import type { TableContext } from '@services/database/tableContext';
import Fastify, { type FastifyInstance } from 'fastify';
import { Types } from 'mongoose';
import { publicDatabaseRoute, publicDatabaseRouter } from './database.routes';

const state = vi.hoisted(() => ({
  publicRead: false as unknown,
  listCalls: [] as Record<string, unknown>[],
}));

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
  createTableResolver: () => async (): Promise<TableContext> => {
    const context = getTestTableContext('post');

    return {
      ...context,
      definition: {
        ...context.definition,
        options: {
          ...context.definition.options,
          publicRead: state.publicRead as never,
        },
      },
    };
  },
}));

vi.mock('@services/database/databaseRecord.service', () => ({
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

  it('refuses a filter on a hidden field', async () => {
    const response = await list({ where: { views: { gt: 10 } } });

    expect(response.statusCode).toBe(400);
  });

  it('refuses a table that is not public', async () => {
    state.publicRead = false;

    expect((await list()).statusCode).toBe(403);
  });
});
