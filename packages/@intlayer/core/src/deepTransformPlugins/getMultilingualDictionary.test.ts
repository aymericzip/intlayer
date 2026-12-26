import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { t } from '../transpiler';
import { getMultilingualDictionary } from './getMultilingualDictionary';

describe('getMultilingualDictionary', () => {
  it('should wrap primitives with t({[locale]: value}) and remove locale', () => {
    const input: Dictionary = {
      key: 'about',
      locale: 'en',
      content: {
        title: 'Hello',
        count: 2,
        active: true,
        nested: { label: 'X' },
        arr: ['y', 1, false],
      },
    };

    const result = getMultilingualDictionary(input);

    expect(result).toEqual({
      key: 'about',
      content: {
        title: t({ en: 'Hello' }),
        count: t({ en: 2 }),
        active: t({ en: true }),
        nested: { label: t({ en: 'X' }) },
        arr: [t({ en: 'y' }), t({ en: 1 }), t({ en: false })],
      },
    });
    // Ensure locale is removed
    expect((result as any).locale).toBeUndefined();
  });

  it('should return dictionary unchanged when no locale is provided', () => {
    const input: Dictionary = {
      key: 'noop',
      content: { value: 'unchanged' },
    };

    const result = getMultilingualDictionary(input);

    expect(result).toBe(input);
    expect(result).toEqual({ key: 'noop', content: { value: 'unchanged' } });
  });

  it('should keep the attributes of a node wrapped in another one', () => {
    const file = { $file: './doc.md', $content: '# Doc' };

    const result = getMultilingualDictionary({
      key: 'wrapped',
      locale: 'en',
      content: {
        count: { $insert: { $plural: { other: 'items' }, $variable: 'total' } },
        doc: { $md: file },
      },
    });

    expect(result.content).toEqual({
      count: {
        $insert: {
          $plural: { other: t({ en: 'items' }) },
          $variable: 'total',
        },
      },
      doc: { $md: file },
    });
  });

  it('should keep the translations already there', () => {
    const result = getMultilingualDictionary({
      key: 'translated',
      locale: 'en',
      content: { title: t({ en: 'Title', fr: 'Titre' }), body: 'Body' },
    } as Dictionary);

    expect(result.content).toEqual({
      title: t({ en: 'Title', fr: 'Titre' }),
      body: t({ en: 'Body' }),
    });
  });
});
