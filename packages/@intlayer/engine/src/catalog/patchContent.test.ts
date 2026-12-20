import { describe, expect, it } from 'bun:test';
import { patchContent, pickOwnFields } from './patchContent';

describe('patchContent', () => {
  it('returns the source when nothing changed', () => {
    const source = { greeting: 'Hi {{ name }}' };

    expect(
      patchContent(
        source,
        { greeting: 'Hi {{name}}' },
        { greeting: 'Hi {{name}}' }
      )
    ).toBe(source);
  });

  it('keeps the spelling of the messages that did not change', () => {
    expect(
      patchContent(
        { greeting: 'Hi {{ name }}', title: 'Old' },
        { greeting: 'Hi {{name}}', title: 'Old' },
        { greeting: 'Hi {{name}}', title: 'New' }
      )
    ).toEqual({ greeting: 'Hi {{ name }}', title: 'New' });
  });

  it('removes the keys removed from the content', () => {
    expect(
      patchContent({ a: 'A', b: 'B' }, { a: 'A', b: 'B' }, { a: 'A' })
    ).toEqual({ a: 'A' });
  });

  it('keeps the keys the content never read', () => {
    expect(
      patchContent({ a: 'A', unknown: 'kept' }, { a: 'A' }, { a: 'Changed' })
    ).toEqual({ a: 'Changed', unknown: 'kept' });
  });

  it('adds new keys', () => {
    expect(patchContent({ a: 'A' }, { a: 'A' }, { a: 'A', b: 'B' })).toEqual({
      a: 'A',
      b: 'B',
    });
  });

  it('patches nested objects and arrays of the same length', () => {
    expect(
      patchContent(
        { list: ['x ', 'y'], nested: { a: 'A ', b: 'B' } },
        { list: ['x', 'y'], nested: { a: 'A', b: 'B' } },
        { list: ['x', 'z'], nested: { a: 'A', b: 'C' } }
      )
    ).toEqual({ list: ['x ', 'z'], nested: { a: 'A ', b: 'C' } });
  });

  it('replaces an array whose length changed', () => {
    expect(patchContent(['a'], ['a'], ['a', 'b'])).toEqual(['a', 'b']);
  });

  it('renames a plural suffix only when the message changed', () => {
    expect(
      patchContent(
        { item_plural: '{{count}} items', item: '{{count}} item' },
        { item_other: '{{count}} items', item_one: '{{count}} item' },
        { item_other: '{{count}} items', item_one: '{{count}} item' }
      )
    ).toEqual({ item_plural: '{{count}} items', item: '{{count}} item' });
  });
});

describe('pickOwnFields', () => {
  it('keeps only the fields of the source', () => {
    expect(
      pickOwnFields(
        { title: 'Merged', other: 'From another source' },
        { title: 'Mine' }
      )
    ).toEqual({ title: 'Merged' });
  });

  it('goes down nested objects, nodes kept whole', () => {
    const node = { nodeType: 'translation', translation: { en: 'Hi' } };

    expect(
      pickOwnFields(
        { section: { title: node, extra: 'x' } },
        { section: { title: 'Mine' } }
      )
    ).toEqual({ section: { title: node } });
  });

  it('falls back on the source value when the merge has none', () => {
    expect(pickOwnFields(undefined, { title: 'Mine' })).toEqual({
      title: 'Mine',
    });
    expect(pickOwnFields({}, { title: 'Mine' })).toEqual({ title: 'Mine' });
  });
});
