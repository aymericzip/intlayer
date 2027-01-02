import { describe, expect, it } from 'bun:test';
import { compile } from '@intlayer/core/markdown';
import { compileMarkdown, htmlRuntime } from './installIntlayerMarkdown';

describe('htmlRuntime', () => {
  it('writes a style attribute back to CSS text', () => {
    const html = compile('<div style="font-size: 2em; color: red">Text</div>', {
      runtime: htmlRuntime,
    }) as string;

    expect(html).toContain('style="font-size:2em;color:red"');
    expect(html).not.toContain('[object Object]');
  });
});

describe('compileMarkdown', () => {
  it('applies the compiler options to a markdown source', () => {
    expect(compileMarkdown('a', { forceBlock: true })).toBe('<p>a</p>\n');
    expect(
      compileMarkdown('# a', { wrapper: 'article', forceWrapper: true })
    ).toBe('<article><h1 id="a">a</h1></article>');
  });
});
