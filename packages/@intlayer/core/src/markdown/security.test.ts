import { describe, expect, it } from 'bun:test';
import { compile, createHTMLRuntime, type MarkdownOptions } from './index';

const runtime = createHTMLRuntime(() => '');

const render = (markdown: string, options?: MarkdownOptions) =>
  String(compile(markdown, { runtime }, options));

describe('markdown denial of service', () => {
  it.each([
    ['backticks in a component', '<Tab>', '`', '</Tab>'],
    ['strikethrough in an element', '<div>\n', '~~', '</div>'],
    ['nested elements', '', '<b>', '</b>'],
    ['nested quotes', '', '> ', 'a'],
    ['opening brackets', '', '[', ''],
    ['opening links', '', '[a](<', '>'],
    ['opening images', '', '![a](" ', ')'],
    ['emphasis around brackets', '', '*[', ''],
    ['spaces in a heading', '# a', ' ', 'b'],
    ['blank lines in a list', '- a\n', ' \n', 'x'],
    ['unclosed comments', '', '<!--', ''],
    ['unclosed attributes', '<a ', 'b={', '/>'],
  ])('renders %s in a short time', (_name, start, unit, end) => {
    const source = start + unit.repeat(20_000 / unit.length) + end;
    const startTime = performance.now();

    render(source);

    expect(performance.now() - startTime).toBeLessThan(2000);
  });

  it('renders a megabyte of unclosed attributes in a short time', () => {
    const startTime = performance.now();

    render(`<a ${'b={'.repeat(350_000)}/>`);

    expect(performance.now() - startTime).toBeLessThan(3000);
  });

  it('renders a list too long to be spread in a call', () => {
    expect(render('- a\n'.repeat(200_000))).toStartWith('<ul><li>a</li>');
  });
});

describe('markdown slugs', () => {
  it.each([
    ['# Café & Crème', 'cafe--creme'],
    ['# Step‑by‑step', 'stepbystep'],
    ['# 日本語 🎉 ok', '日本語--ok'],
  ])('gives %s the identifier %s', (source, id) => {
    expect(render(source)).toContain(`<h1 id="${id}">`);
  });
});

describe('markdown injection', () => {
  it('escapes the text and the code written in HTML strings', () => {
    expect(render('`<img onerror=x>` &lt;script&gt;')).toBe(
      '<span><code>&lt;img onerror=x&gt;</code> &lt;script&gt;</span>'
    );
    expect(render('```\n<b>\n```')).toContain('&lt;b&gt;');
    expect(
      render('<img src=x onerror=alert(1)>', { disableParsingRawHTML: true })
    ).not.toContain('<img');
  });

  it.each([
    'onclick="a"',
    'ONERROR="a"',
    'on-click="a"',
    'innerHTML="<b>"',
    'inner-hTML="<b>"',
    '_innerHTML="<b>"',
    'dangerouslySetInnerHTML="a"',
    'srcdoc="<script>"',
    'onclick',
  ])('drops the attribute %s', (attribute) => {
    expect(render(`<p ${attribute}>a</p>`)).toBe('<span><p>a</p></span>');
  });

  it('drops the elements taking over the page with `tagfilter`', () => {
    for (const tag of ['script', 'iframe', 'base', 'meta', 'object', 'form']) {
      expect(render(`a <${tag} x="y">`, { tagfilter: true })).not.toContain(
        `<${tag}`
      );
    }
  });

  it('reads no property of the prototypes', () => {
    const elements: unknown[] = [];

    compile('<constructor>a</constructor> [b][constructor]', {
      runtime: {
        createElement: (type) => {
          elements.push(type);
          return null;
        },
      },
      components: {},
    });

    expect(elements.every((type) => typeof type === 'string')).toBe(true);
  });

  it('gives a textarea its content only', () => {
    expect(render('<textarea rows="2" value="a">b</textarea>')).toBe(
      '<span><textarea rows="2">b</textarea></span>'
    );
  });

  it('keeps percentages in styles', () => {
    expect(render('<p style="width:50%">a</p>')).toContain('width:50%');
  });
});
