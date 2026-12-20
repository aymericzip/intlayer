import {
  type JsonSchemaNode,
  type NormalizedTableOptions,
  normalizeTableOptions,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import type { DatabaseTableDocument } from '@/types/database.types';
import {
  createTableContext,
  type ProjectLocales,
  type TableContext,
} from './tableContext';

/*
 * Tables of a blog, for the tests of the database services: references with
 * the three `onDelete` rules, a unique index, translatable fields and dates.
 */

/** Locales of the test project. */
export const testLocales: ProjectLocales = {
  locales: ['en', 'fr', 'es'] as Locale[],
  defaultLocale: 'en' as Locale,
};

/** Builds a stored table from its schema and options. */
const createTableDocument = (
  name: string,
  jsonSchema: JsonSchemaNode,
  options: Partial<NormalizedTableOptions> = {}
): DatabaseTableDocument =>
  ({
    name,
    jsonSchema,
    schemaHash: `sha256:${name}`,
    options: { ...normalizeTableOptions(), ...options },
    version: 1,
    status: 'active',
    storage: 'shared',
    recordCount: 0,
    storageBytes: 0,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  }) as DatabaseTableDocument;

export const authorTable = createTableDocument('author', {
  type: 'object',
  properties: { name: { type: 'string', minLength: 1 } },
  required: ['name'],
  additionalProperties: false,
});

export const tagTable = createTableDocument('tag', {
  type: 'object',
  properties: { label: { type: 'string' } },
  required: ['label'],
  additionalProperties: false,
});

export const postTable = createTableDocument(
  'post',
  {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        maxLength: 20,
        intlayer: { translatable: true },
      },
      slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
      views: { type: 'integer', minimum: 0, default: 0 },
      publishedAt: {
        type: 'string',
        format: 'date-time',
        intlayer: { date: true },
      },
      authorId: {
        type: 'string',
        intlayer: { ref: 'author', onDelete: 'restrict' },
      },
      tagIds: {
        type: 'array',
        maxItems: 5,
        items: { type: 'string', intlayer: { ref: 'tag', onDelete: 'unlink' } },
      },
      seo: {
        type: 'object',
        properties: {
          description: {
            type: 'string',
            intlayer: { translatable: true },
          },
          keywords: { type: 'string' },
        },
        additionalProperties: false,
      },
    },
    required: ['title', 'slug', 'views'],
    additionalProperties: false,
  },
  {
    indexes: [{ fields: ['slug'], unique: true }],
    variants: { enabled: true, names: null, objects: true },
    relations: {
      author: { field: 'authorId' },
      tags: { field: 'tagIds' },
      comments: { table: 'comment', field: 'postId' },
    },
  }
);

export const commentTable = createTableDocument('comment', {
  type: 'object',
  properties: {
    body: { type: 'string' },
    postId: {
      type: 'string',
      intlayer: { ref: 'post', onDelete: 'cascade' },
    },
  },
  required: ['body', 'postId'],
  additionalProperties: false,
});

/** Stored tables by name. */
export const testTables: Record<string, DatabaseTableDocument> = {
  author: authorTable,
  tag: tagTable,
  post: postTable,
  comment: commentTable,
};

/** Context of a test table. */
export const getTestTableContext = (name: string): TableContext => {
  const table = testTables[name];

  if (!table) throw new Error(`Unknown test table "${name}".`);

  return createTableContext(table, testLocales);
};
