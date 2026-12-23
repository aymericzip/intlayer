import { describe, expect, it } from 'bun:test';
import { getHTML } from '@intlayer/core/interpreter';
import { html, t } from '@intlayer/core/transpiler';
import { decodeHTMLEntities, decodeHTMLNodes } from './decodeHTMLEntities';

describe('decodeHTMLEntities', () => {
  it.each([
    ['240 &times; 240', '240 × 240'],
    [
      '1&nbsp;px&hellip; &mdash; &euro;5 &rarr; &hearts;',
      '1\u00a0px… — €5 → ♥',
    ],
    ['&Eacute;t&eacute; &Yuml;&yuml; &Sigma;&sigmaf;&sigma;', 'Été Ÿÿ Σςσ'],
    ['it&apos;s &frac12; &there4; &lang;&rang;', "it's ½ ∴ ⟨⟩"],
    ['&#215; &#xD7; &#Xd7; &#x1F600;', '× × × 😀'],
  ])('decodes %s', (source, expected) => {
    expect(decodeHTMLEntities(source)).toBe(expected);
  });

  it('keeps the characters parsed at runtime encoded', () => {
    expect(decodeHTMLEntities('&lt;br/&gt; &amp;times; &quot;')).toBe(
      '&lt;br/&gt; &amp;times; &quot;'
    );
    expect(decodeHTMLEntities('&#60;&#x3E;&#38;&#34;&#x7B;&#125;')).toBe(
      '&lt;&gt;&amp;&quot;&#123;&#125;'
    );
  });

  it.each([
    'A & B; R&D',
    '&unknown; &constructor;',
    '&TIMES; &times',
    '&#0; &#1114112; &#x110000; &#; &#x;',
  ])('leaves %s as written', (source) => {
    expect(decodeHTMLEntities(source)).toBe(source);
  });
});

describe('decodeHTMLNodes', () => {
  it('decodes html nodes only, at any depth, without mutating the input', () => {
    const listedNode = html('&times;');
    const content = {
      text: '&times;',
      list: [listedNode, 'A &times; B'],
      nested: html(t({ en: '<b>1 &times; 2</b>', fr: '2 &times; 1' })),
    };
    const source = structuredClone(content);

    expect(decodeHTMLNodes(content)).toEqual({
      text: '&times;',
      list: [{ ...listedNode, html: '×' }, 'A &times; B'],
      nested: {
        ...source.nested,
        html: {
          nodeType: 'translation',
          translation: { en: '<b>1 × 2</b>', fr: '2 × 1' },
        },
      },
    });
    expect(content).toEqual(source);
  });

  it('returns the same reference when there is nothing to decode', () => {
    const content = { title: 'A &times; B', body: html('<b>bold</b>') };

    expect(decodeHTMLNodes(content)).toBe(content);
  });

  it('gives the author text back once rendered', () => {
    const { html: built } = decodeHTMLNodes(
      html('240 &times; 240 &lt;br/&gt; &amp;times; &#x3C;')
    );

    expect(getHTML(built, {})).toBe('240 × 240 <br/> &times; <');
  });
});
