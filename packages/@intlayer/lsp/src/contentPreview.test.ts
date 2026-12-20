import { describe, expect, it } from 'bun:test';
import {
  collectNestedNodeDictionaryKeys,
  formatContentPreview,
  getValueFromPath,
  pickPreviewContent,
  resolveIntlayerNode,
  stripAccessorSuffix,
} from './contentPreview';

const translation = (values: Record<string, unknown>) => ({
  nodeType: 'translation',
  translation: values,
});

describe('resolveIntlayerNode', () => {
  it('picks the requested locale, then English, then any', () => {
    expect(
      resolveIntlayerNode(translation({ en: 'Hi', fr: 'Salut' }), 'fr')
    ).toBe('Salut');
    expect(resolveIntlayerNode(translation({ en: 'Hi' }), 'fr')).toBe('Hi');
    expect(resolveIntlayerNode(translation({ es: 'Hola' }), 'fr')).toBe('Hola');
  });

  it('keeps branch maps and unwraps wrapper nodes', () => {
    const node = {
      nodeType: 'enumeration',
      enumeration: { '0': translation({ en: 'none' }), fallback: 'many' },
    };

    expect(resolveIntlayerNode(node, 'en')).toEqual({
      '0': 'none',
      fallback: 'many',
    });
    expect(
      resolveIntlayerNode({ nodeType: 'markdown', markdown: '# Title' }, 'en')
    ).toBe('# Title');
  });

  it('resolves nest() through the given resolver, else shows the reference', () => {
    const node = {
      nodeType: 'nested',
      nested: { dictionaryKey: 'shared', path: 'cta' },
    };

    expect(resolveIntlayerNode(node, 'en')).toBe('shared.cta');
    expect(
      resolveIntlayerNode(node, 'en', () => ({
        cta: translation({ en: 'Go' }),
      }))
    ).toBe('Go');
  });
});

describe('getValueFromPath', () => {
  const content = { hero: { title: translation({ en: 'Welcome' }) }, list: [] };

  it('walks the path and skips framework accessors', () => {
    expect(getValueFromPath(content, ['hero', 'title', 'value'], 'en')).toBe(
      'Welcome'
    );
  });

  it('stops at a method call once inside the content', () => {
    expect(getValueFromPath(content, ['list', 'map'], 'en')).toEqual([]);
  });

  it('returns null when the first segment is not in the content', () => {
    expect(getValueFromPath(content, ['missing'], 'en')).toBeNull();
  });
});

describe('formatContentPreview', () => {
  it('collapses whitespace and truncates', () => {
    expect(formatContentPreview('  a\n  b  ')).toBe('a b');
    expect(formatContentPreview('abcdef', 3)).toBe('abc...');
  });

  it('shows structures as JSON and React elements as their text', () => {
    expect(formatContentPreview({ one: 'a' })).toBe('{"one":"a"}');
    expect(
      formatContentPreview({ props: { children: ['Hello ', 'world'] } })
    ).toBe('Hello world');
  });

  it('returns null for empty values', () => {
    expect(formatContentPreview(undefined)).toBeNull();
    expect(formatContentPreview('   ')).toBeNull();
  });
});

describe('pickPreviewContent', () => {
  it('prefers the default locale, then a multilingual dictionary', () => {
    const dictionaries = [
      { locale: 'fr', content: 'fr' },
      { content: 'multilingual' },
      { locale: 'en', content: 'en' },
    ];

    expect(pickPreviewContent(dictionaries, 'en')).toBe('en');
    expect(pickPreviewContent(dictionaries, 'de')).toBe('multilingual');
    expect(pickPreviewContent([], 'en')).toBeNull();
  });
});

describe('helpers', () => {
  it('strips a trailing accessor', () => {
    expect(stripAccessorSuffix(['title', 'value'])).toEqual({
      fieldPath: ['title'],
      hasAccessor: true,
    });
  });

  it('collects the dictionaries nest() nodes point at', () => {
    expect(
      collectNestedNodeDictionaryKeys({
        a: { nodeType: 'nested', nested: { dictionaryKey: 'shared' } },
        b: [{ nodeType: 'nested', nested: { dictionaryKey: 'footer' } }],
      })
    ).toEqual(['shared', 'footer']);
  });
});
