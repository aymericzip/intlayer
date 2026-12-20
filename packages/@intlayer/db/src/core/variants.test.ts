import { describe, expect, it } from 'bun:test';
import { DatabaseError } from './DatabaseError';
import { normalizeTableOptions } from './tableDefinition';
import {
  assertVariantAllowed,
  findProtectedVariantFields,
  getVariantKey,
  getVariantKeyChain,
  isObjectVariantKey,
  mergeVariantData,
  pickVariantKey,
} from './variants';

describe('getVariantKey', () => {
  it('uses the name of a named variant', async () => {
    expect(await getVariantKey('short_title')).toBe('short_title');
  });

  it('hashes an object variant, whatever the order of its keys', async () => {
    const first = await getVariantKey({ tenant: 'school1', plan: 2 });
    const second = await getVariantKey({ plan: 2, tenant: 'school1' });

    expect(first).toBe(second);
    expect(isObjectVariantKey(first)).toBe(true);
    expect(await getVariantKey({ tenant: 'school2', plan: 2 })).not.toBe(first);
  });
});

describe('variant resolution', () => {
  it('stops the chain at default', async () => {
    expect(
      await getVariantKeyChain(['black_friday', 'default', 'short_title'])
    ).toEqual(['black_friday']);
    expect(await getVariantKeyChain('default')).toEqual([]);
    expect(await getVariantKeyChain(undefined)).toEqual([]);
  });

  it('picks the first variant the record has, else the base', async () => {
    const chain = await getVariantKeyChain(['black_friday', 'short_title']);

    expect(pickVariantKey(chain, new Set(['short_title']))).toBe('short_title');
    expect(pickVariantKey(chain, new Set(['other']))).toBeNull();
  });

  it('serves the base for an unknown object variant', async () => {
    const chain = await getVariantKeyChain({ tenant: 'unknown' });

    expect(pickVariantKey(chain, new Set(['short_title']))).toBeNull();
  });

  it('inherits the fields a variant does not override', () => {
    expect(
      mergeVariantData(
        { title: { fr: 'Menu complet' }, price: 5 },
        { title: { fr: 'Menu étudiant' } }
      )
    ).toEqual({ title: { fr: 'Menu étudiant' }, price: 5 });
  });

  it('lists the protected fields a variant tries to override', () => {
    expect(
      findProtectedVariantFields(
        { slug: 'x', authorId: 'a', title: 't' },
        new Set(['slug', 'authorId'])
      )
    ).toEqual(['slug', 'authorId']);
  });
});

describe('normalizeTableOptions', () => {
  it('keeps the tags attached to the table', () => {
    expect(normalizeTableOptions({ tags: ['shop'] }).tags).toEqual(['shop']);
  });
});

describe('assertVariantAllowed', () => {
  const allowed = normalizeTableOptions({
    variants: { names: ['short_title'], objects: true },
  }).variants;

  it('accepts declared names and objects', () => {
    expect(() =>
      assertVariantAllowed('short_title', { table: 'item', options: allowed })
    ).not.toThrow();
    expect(() =>
      assertVariantAllowed(
        { tenant: 'school1' },
        { table: 'item', options: allowed }
      )
    ).not.toThrow();
  });

  it.each([
    ['an undeclared name', 'black_friday', allowed],
    ['default', 'default', allowed],
    ['an empty object', {}, allowed],
    [
      'an object on a names-only table',
      { tenant: 'x' },
      normalizeTableOptions({ variants: { names: ['a'] } }).variants,
    ],
    [
      'any variant on a table without variants',
      'a',
      normalizeTableOptions({}).variants,
    ],
  ])('refuses %s', (_label, variant, options) => {
    expect(() =>
      assertVariantAllowed(variant, { table: 'item', options })
    ).toThrow(DatabaseError);
  });
});
