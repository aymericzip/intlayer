import { describe, expect, it } from 'bun:test';
import { compileMarkdown } from './compiler';

describe('markdown runtime', () => {
  it('writes the alignment of a table and a style attribute as CSS', () => {
    const html = compileMarkdown(
      '| a | b |\n| --- | :-: |\n| 1 | 2 |\n\n<p style="font-size: 2em">c</p>\n'
    );

    expect(html).toContain('<td>1</td><td style="text-align:center">2</td>');
    expect(html).toContain('<p style="font-size:2em">c</p>');
    expect(html).not.toContain('[object Object]');
  });

  it('writes HTML attribute names', () => {
    expect(compileMarkdown('<label class="a" for="b">c</label>')).toBe(
      '<span><label class="a" for="b">c</label></span>'
    );
  });

  it('passes their props and children to component overrides', () => {
    const html = compileMarkdown('# a *b*', {
      components: {
        h1: ({ id, children }: { id: string; children: string | string[] }) =>
          `<h2 id="${id}">${[children].flat().join('')}</h2>`,
      },
    });

    expect(html).toBe('<h2 id="a-b">a <em>b</em></h2>');
  });
});
