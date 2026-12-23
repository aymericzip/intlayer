// @vitest-environment jsdom
import { describe, expect, it } from 'bun:test';
import { html, render } from 'lit';
import { renderHTMLContent, toLitValue } from './renderHTMLContent';

const renderToHTML = (value: unknown): string => {
  const container = document.createElement('div');
  render(html`${toLitValue(value)}`, container);

  return container.innerHTML.replace(/<!--[^>]*-->/g, '');
};

describe('renderHTMLContent', () => {
  it('returns an HTML string when the components return HTML strings', () => {
    expect(
      renderHTMLContent('<p class="lead">A &amp; <Badge>B</Badge><br/></p>', {
        Badge: ({ children }) => `<span>${children}</span>`,
      })
    ).toBe('<p class="lead">A &amp; <span>B</span><br></p>');
  });

  it('keeps only the content of unknown tags', () => {
    expect(renderHTMLContent('<p><Unknown>text</Unknown></p>')).toBe(
      '<p>text</p>'
    );
  });

  it('renders template components inside standard tags', () => {
    const rendered = renderHTMLContent(
      '<ul class="list"><li><Badge>beta &amp; co</Badge></li></ul>',
      { Badge: ({ children }) => html`<em>${children}</em>` }
    );

    expect(typeof rendered).not.toBe('string');
    expect(renderToHTML(rendered)).toBe(
      '<ul class="list"><li><em>beta &amp; co</em></li></ul>'
    );
  });

  it('gives template components children usable as HTML strings', () => {
    expect(
      renderHTMLContent('<Box><b>x</b></Box>', {
        Box: ({ children }) =>
          `<div>${(children as unknown[]).map(String).join('')}</div>`,
      })
    ).toBe('<div><b>x</b></div>');
  });
});
