import { describe, expect, it } from 'bun:test';
import { formatContentPreview, resolveIntlayerNode } from './contentPreview';
import { parseBuiltDictionaries } from './parseBuiltDictionaries';

const V9_TITLE = {
  nodeType: 'translation',
  translation: { en: 'Page not found', fr: 'Page introuvable' },
};

const parseContent = (content: unknown): unknown =>
  parseBuiltDictionaries(JSON.stringify([{ key: 'home', content }]))[0]
    ?.content;

describe('parseBuiltDictionaries', () => {
  it('converts the nodes of a v9 project', () => {
    expect(
      parseContent({
        title: V9_TITLE,
        footer: {
          nodeType: 'nested',
          nested: { dictionaryKey: 'footer', path: 'links' },
        },
      })
    ).toEqual({
      title: { $t: V9_TITLE.translation },
      footer: { $nest: 'footer', $path: 'links' },
    });
  });

  it('previews the text of a v9 node', () => {
    const { title } = parseContent({ title: V9_TITLE }) as { title: unknown };

    expect(formatContentPreview(resolveIntlayerNode(title, 'en'))).toBe(
      'Page not found'
    );
  });

  it('keeps the v10 contents as written', () => {
    const content = {
      title: { $t: { en: 'Hi' } },
      $$price: '10',
      // A field that happens to be named as the v9 key
      nodeType: 'section',
    };

    expect(parseContent(content)).toEqual(content);
  });

  it('keeps a v9 node that cannot be converted', () => {
    const broken = { nodeType: 'translation' };

    expect(parseContent({ title: V9_TITLE, broken })).toEqual({
      title: { $t: V9_TITLE.translation },
      broken,
    });
  });

  it('reads the single dictionary of a merged file', () => {
    expect(parseBuiltDictionaries('{ "key": "home", "content": {} }')).toEqual([
      { key: 'home', content: {} },
    ]);
  });
});
