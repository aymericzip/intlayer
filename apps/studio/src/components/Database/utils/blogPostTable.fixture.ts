import type {
  DatabaseRecordAPI,
  DatabaseTableAPI,
} from '@intlayer/backend-contract/database';

/** A table using every field kind the CMS handles, for tests. */
export const blogPostTable: DatabaseTableAPI = {
  name: 'blogPost',
  description: 'Articles of the blog',
  jsonSchema: {
    type: 'object',
    properties: {
      title: {
        type: 'string',
        maxLength: 120,
        intlayer: { translatable: true },
      },
      slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
      body: {
        type: 'string',
        intlayer: { translatable: true, format: 'markdown' },
      },
      summary: { type: 'string', maxLength: 500 },
      views: { type: 'integer', minimum: 0 },
      rating: { anyOf: [{ type: 'number', maximum: 5 }, { type: 'null' }] },
      status: { type: 'string', enum: ['draft', 'published'] },
      featured: { type: 'boolean', default: false },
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
        properties: { description: { type: 'string', maxLength: 160 } },
        required: ['description'],
      },
      links: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string', minLength: 1 },
            url: { type: 'string', format: 'uri' },
          },
          required: ['label', 'url'],
        },
      },
    },
    required: [
      'title',
      'slug',
      'body',
      'status',
      'featured',
      'authorId',
      'seo',
    ],
  },
  schemaHash: 'sha256:00',
  options: {
    indexes: [{ fields: ['slug'], unique: true }],
    autoFill: true,
    publicRead: false,
    owner: null,
    relations: { author: { field: 'authorId' } },
    variants: { enabled: true, names: ['short', 'long'], objects: false },
  },
  version: 3,
  status: 'active',
  storage: 'shared',
  recordCount: 2,
  storageBytes: 4096,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-14T00:00:00.000Z',
};

/** A record of {@link blogPostTable}, read without locale. */
export const blogPostRecord: DatabaseRecordAPI = {
  _id: 'post-1',
  table: 'blogPost',
  data: {
    title: { en: 'Hello', fr: 'Bonjour' },
    slug: 'hello',
    body: { en: '# Hello' },
    status: 'published',
    featured: false,
    authorId: 'author-1',
    seo: { description: 'Greetings' },
  },
  sourceLocale: 'en',
  translations: {
    title: {
      en: { status: 'source', sourceHash: 'h1', updatedAt: '2026-12-14' },
      fr: { status: 'auto', sourceHash: 'h1', updatedAt: '2026-12-14' },
      es: { status: 'pending', updatedAt: '2026-12-14' },
    },
    body: {
      en: { status: 'source', sourceHash: 'h2', updatedAt: '2026-12-14' },
    },
  },
  schemaVersion: 3,
  schemaValid: true,
  createdAt: '2026-12-14T00:00:00.000Z',
  updatedAt: '2026-12-14T00:00:00.000Z',
};
