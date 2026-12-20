import { describe, expect, it } from 'bun:test';
import { z } from 'zod';
import { formatDatabaseRegistry } from './formatDatabaseRegistry';
import { zodToTsString } from './zodToTsString';

/** Metadata set by `translatable()` of `@intlayer/db/schema`. */
const translatable = (schema: z.ZodString) =>
  schema.meta({ intlayer: { translatable: true } });

/** Metadata set by `id()` of `@intlayer/db/schema`. */
const id = (table: string) =>
  z.string().meta({ intlayer: { ref: table, onDelete: 'restrict' } });

const schemas = {
  author: z.object({ name: z.string(), bornAt: z.date().optional() }),
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    summary: translatable(z.string()).optional(),
    authorId: id('author'),
    tagIds: z.array(id('tag')).max(20),
    publishedAt: z.date(),
  }),
  dictionaryOnly: z.object({ label: z.string() }),
};

describe('formatDatabaseRegistry', () => {
  it('describes each table of database.tables', () => {
    const registry = formatDatabaseRegistry(schemas, {
      tables: {
        author: {
          relations: { posts: { table: 'blogPost', field: 'authorId' } },
        },
        tag: {},
        blogPost: {
          relations: {
            author: { field: 'authorId' },
            tags: { field: 'tagIds' },
          },
        },
      },
    });

    expect(registry).toContain(
      `      relations: { "posts": { table: "blogPost"; field: "authorId"; inverse: true; many: true } };`
    );
    expect(registry).toContain(`      translatable: "label";`);
    expect(registry).toContain(
      `      translatable: "title" | "summary";\n      references: { "authorId": "author"; "tagIds": "tag" };\n      relations: { "author": { table: "author"; field: "authorId"; inverse: false; many: false }; "tags": { table: "tag"; field: "tagIds"; inverse: false; many: true } };`
    );
    expect(registry).toContain(`"publishedAt": Date;`);
    expect(registry).toContain(`"bornAt"?: Date | undefined;`);
    expect(registry).not.toContain('dictionaryOnly');
  });

  it('skips tables without schema and unresolvable relations', () => {
    const registry = formatDatabaseRegistry(schemas, {
      tables: {
        ghost: {},
        author: { relations: { broken: { field: 'name' } } },
      },
    });

    expect(registry).not.toContain('ghost');
    expect(registry).toContain(`      relations: {};`);
    expect(registry).toContain(`      translatable: never;`);
  });

  it('returns an empty body without database tables', () => {
    expect(formatDatabaseRegistry(schemas, undefined)).toBe('');
  });
});

describe('zodToTsString dates', () => {
  it('keeps any for dictionaries and prints Date on request', () => {
    const schema = z.object({ at: z.date() });

    expect(zodToTsString(schema)).toContain('"at": any;');
    expect(zodToTsString(schema, { dateType: 'Date' })).toContain(
      '"at": Date;'
    );
  });
});
