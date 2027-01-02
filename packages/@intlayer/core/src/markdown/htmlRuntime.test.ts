import { describe, expect, it } from 'bun:test';
import { compile, createHTMLRuntime, toHTML } from './index';

const runtime = createHTMLRuntime((component, props, children) =>
  (component as (props: object) => string)({
    ...props,
    children: toHTML(children),
  })
);

const render = (markdown: string, components = {}) =>
  compile(markdown, { runtime, components });

describe('createHTMLRuntime', () => {
  it('writes style objects as CSS, and leaves the empty ones out', () => {
    expect(render('| a | b |\n| --- | :-: |\n| 1 | 2 |\n')).toBe(
      '<table><thead><tr><th>a</th><th style="text-align:center">b</th></tr></thead>' +
        '<tbody><tr><td>1</td><td style="text-align:center">2</td></tr></tbody></table>'
    );
    expect(render('<p style="font-size: 2em; color: red">a</p>')).toBe(
      '<span><p style="font-size:2em;color:red">a</p></span>'
    );
  });

  it('writes HTML attribute names, and boolean attributes without a value', () => {
    expect(render('<label class="a" for="b">c</label>')).toBe(
      '<span><label class="a" for="b">c</label></span>'
    );
    expect(render('- [x] a\n- [ ] b\n')).toBe(
      '<ul><li><input checked readOnly type="checkbox"> a</li>' +
        '<li><input readOnly type="checkbox"> b</li></ul>'
    );
  });

  it('does not close void elements', () => {
    expect(render('a<br/>b ![c](/d.png)')).toBe(
      '<span>a<br>b <img alt="c" src="/d.png"></span>'
    );
  });

  it('escapes attribute values, entities hiding a URL scheme included', () => {
    expect(render(`[a](/b?c=1&d=2 'e "f"')`)).toBe(
      '<span><a href="/b?c=1&amp;d=2" title="e &quot;f&quot;">a</a></span>'
    );
    expect(render('<a href="java&#115;cript:alert(1)">a</a>')).not.toContain(
      'java&#115;'
    );
  });

  it('inserts raw content instead of the children', () => {
    expect(
      runtime.createElement('p', { dangerouslySetInnerHTML: { __html: '<b>' } })
    ).toBe('<p><b></p>');
  });

  it('renders components and fragments with their joined children', () => {
    expect(
      render('# a *b*', {
        h1: ({ id, children }: { id: string; children: string }) =>
          `<h1 data-id="${id}">${children}</h1>`,
      })
    ).toBe('<h1 data-id="a-b">a <em>b</em></h1>');
    expect(runtime.Fragment({ children: ['a', ['b', null, 1]] })).toBe('ab1');
  });
});
