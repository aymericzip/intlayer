import { describe, expect, it } from 'bun:test';
import { html, t } from '@intlayer/core/transpiler';
import type { Dictionary } from '@intlayer/types/dictionary';
import { formatDictionary } from './formatDictionary';

describe('formatDictionary', () => {
  it('decodes the entities of html nodes only', () => {
    const { content } = formatDictionary({
      key: 'home',
      content: {
        size: html(t({ en: '240 &times; 240 &lt;br/&gt;' })),
        title: 'A &times; B',
      },
    } as unknown as Dictionary);

    expect(content).toMatchObject({
      size: { html: { translation: { en: '240 × 240 &lt;br/&gt;' } } },
      title: 'A &times; B',
    });
  });

  it('decodes the html nodes created from another format', () => {
    const dictionary = formatDictionary({
      key: 'home',
      format: 'i18next',
      content: { size: '<b>240 &times; 240</b>' },
    } as unknown as Dictionary);

    expect(dictionary).toMatchObject({
      format: 'intlayer',
      content: { size: { nodeType: 'html', html: '<b>240 × 240</b>' } },
    });
  });
});
