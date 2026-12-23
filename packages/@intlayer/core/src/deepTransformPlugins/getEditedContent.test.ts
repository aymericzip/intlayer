import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getEditedContent, getEditedDictionary } from './getEditedContent';

type DictionaryContent = Dictionary['content'];

const translation = (map: Record<string, unknown>) => ({
  nodeType: 'translation' as const,
  translation: map,
});

describe('getEditedContent', () => {
  it('includes a node whose source value changed, reduced to source only', () => {
    const previous: DictionaryContent = {
      title: translation({ en: 'Old', fr: 'Vieux' }),
      body: translation({ en: 'Body', fr: 'Corps' }),
    };
    const next: DictionaryContent = {
      title: translation({ en: 'New', fr: 'Vieux' }),
      body: translation({ en: 'Body', fr: 'Corps' }),
    };

    expect<unknown>(getEditedContent(previous, next, 'en')).toEqual({
      title: translation({ en: 'New' }),
    });
  });

  it('excludes nodes whose source value is unchanged (even if a target changed)', () => {
    const previous: DictionaryContent = {
      title: translation({ en: 'Same', fr: 'Pareil' }),
    };
    const next: DictionaryContent = {
      title: translation({ en: 'Same', fr: 'Different' }),
    };

    expect<unknown>(getEditedContent(previous, next, 'en')).toEqual({});
  });

  it('includes a brand-new node, reduced to source only', () => {
    const previous: DictionaryContent = {
      title: translation({ en: 'Title', fr: 'Titre' }),
    };
    const next: DictionaryContent = {
      title: translation({ en: 'Title', fr: 'Titre' }),
      subtitle: translation({ en: 'Subtitle' }),
    };

    expect<unknown>(getEditedContent(previous, next, 'en')).toEqual({
      subtitle: translation({ en: 'Subtitle' }),
    });
  });

  it('returns {} when nothing changed', () => {
    const content: DictionaryContent = {
      title: translation({ en: 'A', fr: 'A' }),
      nested: { deep: translation({ en: 'B', fr: 'B' }) },
    };

    expect<unknown>(getEditedContent(content, content, 'en')).toEqual({});
  });

  it('handles undefined previous content (full diff → all source-only)', () => {
    const next: DictionaryContent = {
      title: translation({ en: 'Title', fr: 'Titre' }),
    };

    expect<unknown>(getEditedContent(undefined, next, 'en')).toEqual({
      title: translation({ en: 'Title' }),
    });
  });

  it('keeps only the changed branch in nested objects', () => {
    const previous: DictionaryContent = {
      group: {
        a: translation({ en: 'A', fr: 'A' }),
        b: translation({ en: 'B', fr: 'B' }),
      },
    };
    const next: DictionaryContent = {
      group: {
        a: translation({ en: 'A2', fr: 'A' }),
        b: translation({ en: 'B', fr: 'B' }),
      },
    };

    expect<unknown>(getEditedContent(previous, next, 'en')).toEqual({
      group: { a: translation({ en: 'A2' }) },
    });
  });

  it('keeps array alignment: changed item source-only, unchanged item intact', () => {
    const previous: DictionaryContent = {
      items: [
        translation({ en: 'one', fr: 'un' }),
        translation({ en: 'two', fr: 'deux' }),
      ],
    };
    const next: DictionaryContent = {
      items: [
        translation({ en: 'one', fr: 'un' }),
        translation({ en: 'TWO', fr: 'deux' }),
      ],
    };

    expect<unknown>(getEditedContent(previous, next, 'en')).toEqual({
      items: [translation({ en: 'one', fr: 'un' }), translation({ en: 'TWO' })],
    });
  });

  it('ignores plain primitive leaves (not locale-aware)', () => {
    const previous: DictionaryContent = {
      count: 1,
      label: translation({ en: 'A', fr: 'A' }),
    };
    const next: DictionaryContent = {
      count: 2,
      label: translation({ en: 'A', fr: 'A' }),
    };

    expect<unknown>(getEditedContent(previous, next, 'en')).toEqual({});
  });
});

describe('getEditedDictionary', () => {
  it('returns a partial dictionary preserving the key', () => {
    const previous = {
      key: 'my-key',
      content: { title: translation({ en: 'Old', fr: 'Vieux' }) },
    };
    const next = {
      key: 'my-key',
      content: { title: translation({ en: 'New', fr: 'Vieux' }) },
    };

    expect(getEditedDictionary(previous, next, 'en')).toEqual({
      key: 'my-key',
      content: { title: translation({ en: 'New' }) },
    });
  });
});
