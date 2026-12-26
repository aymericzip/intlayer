import { describe, expect, it } from 'bun:test';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import type { Dictionary } from '@intlayer/types/dictionary';
import { isEmptyContent } from './isEmptyContent';
import { omitMissingContent } from './omitMissingContent';

/** French content of a dictionary, as the writers read it. */
const getFrenchContent = (content: unknown): unknown =>
  getPerLocaleDictionary({ key: 'hero', content } as Dictionary, 'fr').content;

const untranslatedNodes = {
  hello: { $insert: { $t: { en: 'Hi {{name}}' } }, $fields: ['name'] },
  items: {
    $plural: {
      one: { $insert: { $t: { en: '1' } }, $fields: ['count'] },
      other: { $t: { en: 'Many' } },
    },
    $variable: 'count',
  },
};

describe('omitMissingContent', () => {
  it('removes the nodes a locale does not translate', () => {
    const content = getFrenchContent({
      title: { $t: { en: 'Title', fr: 'Titre' } },
      ...untranslatedNodes,
    });

    expect(omitMissingContent(content)).toEqual({ title: 'Titre' });
  });

  it('keeps the translated nodes with their attributes', () => {
    const content = {
      hello: { $insert: 'Salut {{name}}', $fields: ['name'] },
      list: ['a', { label: 'b' }],
      empty: {},
      blank: '',
    };

    expect(omitMissingContent(content)).toEqual(content);
  });

  it('tells apart a content without any translation', () => {
    const content = getFrenchContent(untranslatedNodes);

    expect(omitMissingContent(content)).toBeUndefined();
    expect(isEmptyContent(content)).toBe(true);
    expect(isEmptyContent({ hello: { $insert: 'Salut' } })).toBe(false);
  });
});
