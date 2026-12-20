import { describe, expect, it } from 'bun:test';
import { z } from 'zod';
import { getIntlayerFieldMetadata } from '../core/fieldMetadata';
import { id, translatable } from './metadata';
import { serializeTableSchema } from './serializeTableSchema';

describe('translatable', () => {
  it('marks a string field and keeps its checks', () => {
    const title = translatable(z.string().max(120), { format: 'markdown' });

    expect(getIntlayerFieldMetadata(title)).toEqual({
      translatable: true,
      format: 'markdown',
    });
    expect(title.safeParse('a'.repeat(121)).success).toBe(false);
  });

  it('keeps the metadata through .describe()', () => {
    const title = translatable(z.string()).describe('Product title');

    expect(getIntlayerFieldMetadata(title)).toEqual({ translatable: true });
  });

  it('refuses a schema that is not a string', () => {
    expect(() => translatable(z.number() as never)).toThrow(TypeError);
  });
});

describe('id', () => {
  it('marks a reference with restrict by default', () => {
    expect(getIntlayerFieldMetadata(id('author'))).toEqual({
      ref: 'author',
      onDelete: 'restrict',
    });
  });

  it('refuses an empty id', () => {
    expect(id('author').safeParse('').success).toBe(false);
  });
});

describe('serializeTableSchema', () => {
  const blogPost = z
    .object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      authorId: id('author'),
      categoryId: id('category', { onDelete: 'unlink' }).optional(),
      tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20),
      publishedAt: z.date(),
      status: z.enum(['draft', 'published']).default('draft'),
      seo: z.object({ description: translatable(z.string().max(160)) }),
    })
    .describe('Blog post');

  it('carries the translatable and reference metadata', async () => {
    const { jsonSchema } = await serializeTableSchema('blogPost', blogPost);

    expect(jsonSchema.properties?.title).toEqual({
      type: 'string',
      maxLength: 120,
      intlayer: { translatable: true },
    });
    expect(jsonSchema.properties?.authorId?.intlayer).toEqual({
      ref: 'author',
      onDelete: 'restrict',
    });
    expect(jsonSchema.properties?.tagIds?.items?.intlayer).toEqual({
      ref: 'tag',
      onDelete: 'unlink',
    });
    expect(
      jsonSchema.properties?.seo?.properties?.description?.intlayer
    ).toEqual({ translatable: true });
  });

  it('serializes dates as marked ISO strings', async () => {
    const { jsonSchema } = await serializeTableSchema('blogPost', blogPost);

    expect(jsonSchema.properties?.publishedAt).toEqual({
      type: 'string',
      format: 'date-time',
      intlayer: { date: true },
    });
  });

  it('serializes the input shape: defaulted and optional fields are not required', async () => {
    const { jsonSchema } = await serializeTableSchema('blogPost', blogPost);

    expect(jsonSchema.required).toEqual([
      'authorId',
      'publishedAt',
      'seo',
      'slug',
      'tagIds',
      'title',
    ]);
  });

  it('closes every object and drops $schema', async () => {
    const { jsonSchema } = await serializeTableSchema('blogPost', blogPost);

    expect(jsonSchema.additionalProperties).toBe(false);
    expect(jsonSchema.properties?.seo?.additionalProperties).toBe(false);
    expect(jsonSchema).not.toHaveProperty('$schema');
    expect(jsonSchema.description).toBe('Blog post');
  });

  it('gives the same hash whatever the order of the fields', async () => {
    const first = await serializeTableSchema(
      'item',
      z.object({ a: z.string(), b: z.number() })
    );
    const second = await serializeTableSchema(
      'item',
      z.object({ b: z.number(), a: z.string() })
    );
    const changed = await serializeTableSchema(
      'item',
      z.object({ a: z.string().max(3), b: z.number() })
    );

    expect(first.schemaHash).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(first.schemaHash).toBe(second.schemaHash);
    expect(changed.schemaHash).not.toBe(first.schemaHash);
  });

  it('warns about constructs JSON Schema cannot express', async () => {
    const { warnings } = await serializeTableSchema(
      'item',
      z.object({
        name: z.string().refine((value) => value.trim() === value),
        price: z.string().transform((value) => Number(value)),
        plain: z.string(),
      })
    );

    expect(
      warnings.map(({ code, path, severity }) => ({ code, path, severity }))
    ).toEqual([
      { code: 'NON_SERIALIZABLE', path: 'name', severity: 'warning' },
      { code: 'NON_SERIALIZABLE', path: 'price', severity: 'warning' },
    ]);
  });

  it('round-trips through z.fromJSONSchema for backend validation', async () => {
    const { jsonSchema } = await serializeTableSchema(
      'item',
      z.object({ title: translatable(z.string().max(5)), price: z.number() })
    );
    const validator = z.fromJSONSchema(jsonSchema as never);

    expect(validator.safeParse({ title: 'Crous', price: 1 }).success).toBe(
      true
    );
    expect(validator.safeParse({ title: 'Crous 1', price: 1 }).success).toBe(
      false
    );
    expect(
      validator.safeParse({ title: 'Crous', price: 1, $where: 'x' }).success
    ).toBe(false);
  });
});
