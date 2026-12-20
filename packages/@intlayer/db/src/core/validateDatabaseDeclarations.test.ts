import { describe, expect, it } from 'bun:test';
import type { DatabaseTableConfig } from '@intlayer/types/config';
import { type ZodType, z } from 'zod';
import { id, translatable } from '../schema/metadata';
import { serializeTableSchema } from '../schema/serializeTableSchema';
import type { SchemaIssue } from './schemaIssues';
import { validateDatabaseDeclarations } from './validateDatabaseDeclarations';
import { validateTableSchema } from './validateTableSchema';

/** Serializes the schemas and validates them as `database.tables`. */
const validate = async (
  tables: Record<string, { schema: ZodType; config?: DatabaseTableConfig }>,
  localeCount = 3
): Promise<SchemaIssue[]> =>
  validateDatabaseDeclarations(
    await Promise.all(
      Object.entries(tables).map(async ([name, { schema, config }]) => ({
        name,
        jsonSchema: (await serializeTableSchema(name, schema)).jsonSchema,
        config: config ?? {},
      }))
    ),
    { localeCount }
  );

/** Codes of the errors, sorted. */
const errorCodes = (issues: SchemaIssue[]): string[] =>
  issues
    .filter((issue) => issue.severity === 'error')
    .map((issue) => `${issue.table}:${issue.code}:${issue.path ?? ''}`)
    .sort();

describe('validateTableSchema', () => {
  it('refuses invalid table names and non-object roots', () => {
    expect(
      errorCodes(
        validateTableSchema(
          '1item',
          { type: 'object', properties: {} },
          {
            localeCount: 1,
          }
        )
      )
    ).toEqual(['1item:INVALID_TABLE_NAME:']);
    expect(
      errorCodes(
        validateTableSchema('item', { type: 'string' }, { localeCount: 1 })
      )
    ).toEqual(['item:ROOT_NOT_OBJECT:']);
  });

  it('refuses forbidden field names at every depth', async () => {
    const issues = await validate({
      item: {
        schema: z.object({
          _private: z.string(),
          nested: z.object({ 'a.b': z.string(), $where: z.string() }),
        }),
      },
    });

    expect(errorCodes(issues)).toEqual([
      'item:FORBIDDEN_FIELD_NAME:_private',
      'item:FORBIDDEN_FIELD_NAME:nested.$where',
      'item:FORBIDDEN_FIELD_NAME:nested.a.b',
    ]);
  });

  it('refuses unions and records', async () => {
    const issues = await validate({
      item: {
        schema: z.object({
          value: z.union([z.string(), z.number()]),
          map: z.record(z.string(), z.number()),
        }),
      },
    });

    expect(errorCodes(issues)).toEqual([
      'item:UNSUPPORTED_TYPE:map',
      'item:UNSUPPORTED_TYPE:value',
    ]);
  });

  it('accepts nullable fields', async () => {
    const issues = await validate({
      item: { schema: z.object({ note: z.string().nullable() }) },
    });

    expect(errorCodes(issues)).toEqual([]);
  });

  it('accepts translatable strings without max, whatever the locale count', async () => {
    const issues = await validate(
      {
        post: {
          schema: z.object({ content: translatable(z.string()) }),
        },
      },
      30
    );

    expect(issues).toEqual([]);
  });

  it('warns when the bounded strings exceed the record limit', async () => {
    const issues = await validate(
      {
        post: {
          schema: z.object({
            content: translatable(z.string().max(50_000)),
            body: translatable(z.string()),
          }),
        },
      },
      30
    );

    expect(issues.map((issue) => issue.code)).toEqual(['DOCUMENT_TOO_LARGE']);
    expect(issues[0]?.severity).toBe('warning');
    expect(issues[0]?.message).toContain('1501800 bytes');
  });

  it('refuses translatable fields inside arrays', async () => {
    const issues = await validate({
      faq: {
        schema: z.object({
          entries: z.array(
            z.object({ question: translatable(z.string().max(200)) })
          ),
        }),
      },
    });

    expect(errorCodes(issues)).toEqual([
      'faq:TRANSLATABLE_IN_ARRAY:entries[].question',
    ]);
  });
});

describe('references', () => {
  it('accepts the forms of the spec', async () => {
    const issues = await validate({
      author: { schema: z.object({ name: z.string() }) },
      tag: { schema: z.object({ label: translatable(z.string().max(40)) }) },
      category: {
        schema: z.object({
          name: translatable(z.string().max(80)),
          parentId: id('category', { onDelete: 'unlink' }).optional(),
        }),
      },
      blogPost: {
        schema: z.object({
          authorId: id('author'),
          tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20),
        }),
      },
    });

    expect(errorCodes(issues)).toEqual([]);
  });

  it('refuses nested references, arrays without max and unlink on a required field', async () => {
    const issues = await validate({
      author: { schema: z.object({ name: z.string() }) },
      blogPost: {
        schema: z.object({
          meta: z.object({ editorId: id('author') }),
          coAuthorIds: z.array(id('author')),
          bigList: z.array(id('author')).max(500),
          reviewerId: id('author', { onDelete: 'unlink' }),
          ghostId: id('ghost'),
        }),
      },
    });

    expect(errorCodes(issues)).toEqual([
      'blogPost:NESTED_REFERENCE:meta.editorId',
      'blogPost:REFERENCE_ARRAY_TOO_LARGE:bigList',
      'blogPost:REFERENCE_ARRAY_WITHOUT_MAX:coAuthorIds',
      'blogPost:UNKNOWN_REFERENCE_TABLE:ghostId',
      'blogPost:UNLINK_ON_REQUIRED:reviewerId',
    ]);
  });
});

describe('relations', () => {
  const author = z.object({ name: z.string() });
  const blogPost = z.object({ title: z.string(), authorId: id('author') });
  const comment = z.object({ postId: id('blogPost', { onDelete: 'cascade' }) });

  it('accepts direct and inverse relations', async () => {
    const issues = await validate({
      author: {
        schema: author,
        config: {
          relations: { posts: { table: 'blogPost', field: 'authorId' } },
        },
      },
      blogPost: {
        schema: blogPost,
        config: {
          relations: {
            author: { field: 'authorId' },
            comments: { table: 'comment', field: 'postId' },
          },
        },
      },
      comment: { schema: comment },
    });

    expect(errorCodes(issues)).toEqual([]);
  });

  it('refuses relations that cannot be resolved', async () => {
    const issues = await validate({
      author: {
        schema: author,
        config: {
          relations: {
            comments: { table: 'comment', field: 'postId' },
            name: { field: 'authorId' },
            orphans: { table: 'ghost', field: 'authorId' },
          },
        },
      },
      blogPost: {
        schema: blogPost,
        config: {
          relations: {
            heading: { field: 'title' },
            missing: { field: 'nope' },
          },
        },
      },
      comment: { schema: comment },
    });

    expect(errorCodes(issues)).toEqual([
      'author:RELATION_NAME_CONFLICT:name',
      'author:RELATION_TARGET_MISMATCH:comments',
      'author:UNKNOWN_RELATION_FIELD:name',
      'author:UNKNOWN_RELATION_TABLE:orphans',
      'blogPost:RELATION_NOT_REFERENCE:heading',
      'blogPost:UNKNOWN_RELATION_FIELD:missing',
    ]);
  });
});

describe('indexes and variants', () => {
  it('refuses unknown fields, two array fields and invalid variant names', async () => {
    const issues = await validate({
      item: {
        schema: z.object({
          tags: z.array(z.string()).max(5),
          categories: z.array(z.string()).max(5),
          price: z.number(),
        }),
        config: {
          indexes: [['price'], ['tags', 'categories'], ['nope']],
          variants: { names: ['short_title', 'default', 'bad name'] },
        },
      },
    });

    expect(errorCodes(issues)).toEqual([
      'item:INDEX_MULTIPLE_ARRAYS:tags,categories',
      'item:INVALID_VARIANT_NAME:bad name',
      'item:INVALID_VARIANT_NAME:default',
      'item:UNKNOWN_INDEX_FIELD:nope',
    ]);
  });
});
