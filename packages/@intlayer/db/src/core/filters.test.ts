import { describe, expect, it } from 'bun:test';
import { z } from 'zod';
import { id, translatable } from '../schema/metadata';
import { serializeTableSchema } from '../schema/serializeTableSchema';
import { DatabaseError } from './DatabaseError';
import { parseFilter, parseOrderBy } from './filters';
import { analyzeTableSchema } from './jsonSchema';

const { jsonSchema } = await serializeTableSchema(
  'blogPost',
  z.object({
    slug: z.string(),
    title: translatable(z.string().max(120)),
    price: z.number(),
    publishedAt: z.date(),
    tagIds: z.array(id('tag')).max(20),
    seo: z.object({ noIndex: z.boolean() }),
  })
);
const analysis = analyzeTableSchema(jsonSchema);
const options = { locale: 'fr' };

/** Code and reason of the error thrown by `run`. */
const getError = (run: () => unknown): DatabaseError => {
  try {
    run();
  } catch (error) {
    if (error instanceof DatabaseError) return error;
  }
  throw new Error('Expected a DatabaseError');
};

describe('parseFilter', () => {
  it('returns null for an empty clause', () => {
    expect(parseFilter(undefined, analysis, options)).toBeNull();
    expect(parseFilter({}, analysis, options)).toBeNull();
  });

  it('turns a scalar into eq and keeps operators', () => {
    expect(
      parseFilter(
        { slug: 'hello', price: { gte: 1, lt: 10 } },
        analysis,
        options
      )
    ).toEqual({
      type: 'and',
      conditions: [
        {
          type: 'condition',
          field: 'slug',
          operator: 'eq',
          value: 'hello',
          kind: 'string',
        },
        {
          type: 'condition',
          field: 'price',
          operator: 'gte',
          value: 1,
          kind: 'number',
        },
        {
          type: 'condition',
          field: 'price',
          operator: 'lt',
          value: 10,
          kind: 'number',
        },
      ],
    });
  });

  it('compares a translatable field in the requested locale only', () => {
    expect(
      parseFilter({ title: { contains: 'crous' } }, analysis, options)
    ).toEqual({
      type: 'condition',
      field: 'title',
      operator: 'contains',
      value: 'crous',
      kind: 'string',
      locale: 'fr',
    });
  });

  it('accepts has on arrays, nested paths and or', () => {
    expect(
      parseFilter(
        { or: [{ tagIds: { has: 'tag_1' } }, { 'seo.noIndex': true }] },
        analysis,
        options
      )
    ).toEqual({
      type: 'or',
      conditions: [
        {
          type: 'and',
          conditions: [
            {
              type: 'condition',
              field: 'tagIds',
              operator: 'has',
              value: 'tag_1',
              kind: 'array',
            },
          ],
        },
        {
          type: 'and',
          conditions: [
            {
              type: 'condition',
              field: 'seo.noIndex',
              operator: 'eq',
              value: true,
              kind: 'boolean',
            },
          ],
        },
      ],
    });
  });

  it('turns ISO strings into dates for date fields', () => {
    const node = parseFilter(
      { publishedAt: { gte: '2026-01-01T00:00:00.000Z' } },
      analysis,
      options
    );

    expect(node).toMatchObject({ value: new Date('2026-01-01T00:00:00.000Z') });
  });

  it.each([
    ['a raw MongoDB operator', { price: { $gt: 1 } }],
    ['an operator as field', { $where: 'sleep(1000)' }],
    ['an object value', { slug: { eq: { $ne: null } } }],
    ['an unknown field', { password: 'x' }],
    ['contains on a number', { price: { contains: '1' } }],
    ['has on a scalar field', { slug: { has: 'a' } }],
    ['an invalid date', { publishedAt: 'yesterday' }],
    ['a nested object', { seo: { eq: true } }],
    ['an array shorthand', { slug: ['a', 'b'] }],
  ])('refuses %s', (_label, where) => {
    expect(getError(() => parseFilter(where, analysis, options)).code).toBe(
      'INVALID_ARGUMENTS'
    );
  });

  it('caps in, the number of conditions and the nesting', () => {
    const tooManyValues = { slug: { in: Array.from({ length: 101 }, String) } };
    const tooManyConditions = {
      or: Array.from({ length: 21 }, (_, index) => ({ price: index })),
    };
    const tooDeep = { or: [{ or: [{ or: [{ or: [{ price: 1 }] }] }] }] };

    for (const where of [tooManyValues, tooManyConditions, tooDeep]) {
      expect(getError(() => parseFilter(where, analysis, options)).code).toBe(
        'INVALID_ARGUMENTS'
      );
    }
  });
});

describe('parseOrderBy', () => {
  it('validates sort keys, system fields included', () => {
    expect(
      parseOrderBy({ title: 'asc', _createdAt: 'desc' }, analysis, options)
    ).toEqual([
      { field: 'title', direction: 'asc', kind: 'string', locale: 'fr' },
      { field: '_createdAt', direction: 'desc', kind: 'date' },
    ]);
  });

  it('refuses unknown fields, arrays and bad directions', () => {
    for (const orderBy of [
      { nope: 'asc' },
      { tagIds: 'asc' },
      { price: 'up' },
    ]) {
      expect(
        getError(() => parseOrderBy(orderBy, analysis, options)).code
      ).toBe('INVALID_ARGUMENTS');
    }
  });
});
