import { describe, expect, it } from 'bun:test';
import { collectContentTexts, getMatchExcerpt } from './contentTexts';

describe('collectContentTexts', () => {
  it('reads the locales of translation nodes', () => {
    expect(
      collectContentTexts({
        content: { hero: { title: { $t: { en: 'Hello', fr: 'Bonjour' } } } },
      })
    ).toEqual([
      { fieldPath: ['hero', 'title'], locale: 'en', text: 'Hello' },
      { fieldPath: ['hero', 'title'], locale: 'fr', text: 'Bonjour' },
    ]);
  });

  it('follows the fields below a translation node', () => {
    expect(
      collectContentTexts({ content: { $t: { en: { title: 'Hello' } } } })
    ).toEqual([{ fieldPath: ['title'], locale: 'en', text: 'Hello' }]);
  });

  it('uses the locale of per-locale dictionaries', () => {
    expect(
      collectContentTexts({ locale: 'fr', content: { title: 'Bonjour' } })
    ).toEqual([{ fieldPath: ['title'], locale: 'fr', text: 'Bonjour' }]);
  });

  it('stops the path at array items', () => {
    expect(
      collectContentTexts({ content: { items: [{ label: 'One' }] } })
    ).toEqual([{ fieldPath: ['items'], locale: undefined, text: 'One' }]);
  });
});

describe('getMatchExcerpt', () => {
  it('ignores the case, and returns undefined without a match', () => {
    expect(getMatchExcerpt('Create a key', 'create')).toBe('Create a key');
    expect(getMatchExcerpt('Create a key', 'delete')).toBeUndefined();
  });

  it('keeps a late match visible', () => {
    const excerpt = getMatchExcerpt(
      `${'a'.repeat(200)}needle${'b'.repeat(200)}`,
      'needle'
    );

    expect(excerpt).toStartWith('…');
    expect(excerpt).toContain('needle');
    expect(excerpt).toEndWith('…');
  });
});
