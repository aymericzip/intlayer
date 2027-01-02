import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import {
  compile,
  type MarkdownOptions,
  type MarkdownRuntime,
  parseMarkdown,
  renderMarkdownAst,
  RuleType,
} from './index';

type SyntaxCase = {
  name: string;
  source: string;
  expected: string;
  options?: MarkdownOptions;
};

/** Renders elements as HTML strings, with objects such as `style` as JSON. */
const stringRuntime: MarkdownRuntime = {
  createElement: (type, props, ...children) => {
    const attributes = Object.entries(props ?? {})
      .filter(([name]) => name !== 'key')
      .map(([name, value]) => {
        const text =
          typeof value === 'object' ? JSON.stringify(value) : String(value);

        return ` ${name}="${text}"`;
      })
      .join('');
    const content = children.flat(Infinity).join('');

    return `<${String(type)}${attributes}>${content}</${String(type)}>`;
  },
};

const context = { runtime: stringRuntime };

const syntaxCases: SyntaxCase[] = [
  {
    name: 'a setext heading of level 1',
    source: 'Title\n===\n\ntext',
    expected: '<div><h1>Title</h1>\n<p>text</p>\n</div>',
  },
  {
    name: 'a setext heading of level 2',
    source: 'Title\n---\n\ntext',
    expected: '<div><h2>Title</h2>\n<p>text</p>\n</div>',
  },
  {
    name: 'a thematic break',
    source: 'a\n\n---\n\nb',
    expected: '<div><p>a</p>\n<hr></hr><p>b</p>\n</div>',
  },
  {
    name: 'a hard line break',
    source: 'a  \nb',
    expected: '<p>a<br></br>b</p>\n',
  },
  {
    name: 'an indented code block',
    source: '    const a = 1;\n    const b = 2;\n',
    expected:
      '<pre><code className="lang-plaintext">const a = 1;\nconst b = 2;</code></pre>',
  },
  {
    name: 'a fence of tildes',
    source: '~~~ts\na\n~~~\n',
    expected: '<pre><code className="lang-ts">a\n</code></pre>\n',
  },
  {
    name: 'a fence without a language',
    source: '```\na\n```\n',
    expected: '<pre><code className="lang-plaintext">a\n</code></pre>\n',
  },
  {
    name: 'a blockquote holding several lines',
    source: '> a\n> b\n',
    expected: '<blockquote><p>a\nb</p>\n</blockquote>\n',
  },
  {
    name: 'an alert blockquote',
    source: '> [!NOTE]\n> Read me.\n',
    expected:
      '<blockquote className="markdown-alert-note"><header>NOTE</header>Read me.</blockquote>\n',
  },
  {
    name: 'a nested list',
    source: '- a\n  - b\n- c\n',
    expected: '<ul><li>a\n<ul><li>b</li></ul></li><li>c</li></ul>',
  },
  {
    name: 'an ordered list starting at another number',
    source: '3. a\n4. b\n',
    expected: '<ol start="3"><li>a</li><li>b</li></ol>',
  },
  {
    name: 'a task list',
    source: '- [x] done\n- [ ] todo\n',
    expected:
      '<ul><li><input checked="true" readOnly="true" type="checkbox"></input> done</li><li><input checked="false" readOnly="true" type="checkbox"></input> todo</li></ul>',
  },
  {
    name: 'a table with alignments',
    source: '| a | b | c |\n| --- | :-: | --: |\n| 1 | 2 | 3 |\n',
    expected:
      '<table><thead><tr><th style="{}">a</th><th style="{"textAlign":"center"}">b</th><th style="{"textAlign":"right"}">c</th></tr></thead><tbody><tr><td style="{}">1</td><td style="{"textAlign":"center"}">2</td><td style="{"textAlign":"right"}">3</td></tr></tbody></table>',
  },
  {
    name: 'an escaped pipe and a pipe inside code in a table',
    source: '| a | b |\n|---|---|\n| x \\| y | `p | q` |\n',
    expected:
      '<table><thead><tr><th style="{}">a</th><th style="{}">b</th></tr></thead><tbody><tr><td style="{}">x | y</td><td style="{}"><code>p | q</code></td></tr></tbody></table>',
  },
  {
    name: 'an empty table cell',
    source: '| a | b |\n|---|---|\n|  | 2 |\n',
    expected:
      '<table><thead><tr><th style="{}">a</th><th style="{}">b</th></tr></thead><tbody><tr><td style="{}"></td><td style="{}">2</td></tr></tbody></table>',
  },
  {
    name: 'a table header without rows',
    source: '| a | b |\n|---|---|\n',
    expected: '<p> a | b </p>',
  },
  {
    name: 'bold, emphasis, strikethrough and mark',
    source: '**a** __b__ *c* _d_ ~~e~~ ==f==',
    expected:
      '<span><strong>a</strong> <strong>b</strong> <em>c</em> <em>d</em> <del>e</del> <mark>f</mark></span>',
  },
  {
    name: 'nested inline formats',
    source: '**a *b* `c`**',
    expected: '<span><strong>a <em>b</em> <code>c</code></strong></span>',
  },
  {
    name: 'delimiters followed by a space as text',
    source: '2 * 3 * 4 and ** a ** and == b ==',
    expected: '<span>2 * 3 * 4 and <em>* a *</em> and == b ==</span>',
  },
  {
    name: 'inline code holding backticks',
    source: '``a ` b``',
    expected: '<span><code>a ` b</code></span>',
  },
  {
    name: 'escaped characters',
    source: '\\*a\\* \\# \\`b\\`',
    expected: '<span>*a* # `b`</span>',
  },
  {
    name: 'HTML entities',
    source: '&lt;b&gt; &amp; &nbsp;&#65;&#x42; &unknown;',
    expected: '<span><b> & \u00a0AB &unknown;</span>',
  },
  {
    name: 'a shortcode',
    source: 'a :smile: b: c',
    expected: '<span>a :smile: b: c</span>',
  },
  {
    name: 'a link with a title',
    source: '[a](https://a.b "T")',
    expected: '<span><a href="https://a.b" title="T">a</a></span>',
  },
  {
    name: 'a link whose target holds parentheses',
    source: '[a](https://a.b/c_(d))',
    expected: '<span><a href="https://a.b/c_(d)">a</a></span>',
  },
  {
    name: 'a link holding inline formats',
    source: '[**a** `b`](/c)',
    expected: '<span><a href="/c"><strong>a</strong> <code>b</code></a></span>',
  },
  {
    name: 'a link that does not nest in a link',
    source: '[a https://x.y b](/c)',
    expected: '<span><a href="/c">a https://x.y b</a></span>',
  },
  {
    name: 'an image with a title',
    source: '![a](/b.png "T")',
    expected: '<span><img alt="a" title="T" src="/b.png"></img></span>',
  },
  {
    name: 'a reference link',
    source: '[a][r]\n\n[r]: https://a.b "T"\n',
    expected: '<p><a href="https://a.b" title="T">a</a></p>\n',
  },
  {
    name: 'a reference link without its definition',
    source: '[a][r]',
    expected: '<span><span>[a][r]</span></span>',
  },
  {
    name: 'a reference image',
    source: '![a][r]\n\n[r]: /b.png\n',
    expected: '<p><img alt="a" src="/b.png"></img></p>\n',
  },
  {
    name: 'a reference image without its definition',
    source: 'x ![a][r]',
    expected: '<span>x </span>',
  },
  {
    name: 'a footnote reference',
    source: 'a[^1]',
    expected: '<span>a<a href="#1"><sup>1</sup></a></span>',
  },
  {
    name: 'autolinks',
    source: '<https://a.b> <me@a.b> https://c.d/e.',
    expected:
      '<span><a href="https://a.b">https://a.b</a> <a href="mailto:me@a.b">me@a.b</a> <a href="https://c.d/e">https://c.d/e</a>.</span>',
  },
  {
    name: 'a URL scheme that runs code',
    source:
      '[a](javascript:alert(1)) ![b](javascript:x) <a href="vbscript:x">c</a>',
    expected: '<span><a>a</a> <img alt="b"></img> <a>c</a></span>',
  },
  {
    name: 'an encoded URL scheme that runs code',
    source: '[a](java%73cript:x) [b](%E0%A4%A)',
    expected: '<span><a>a</a> <a>b</a></span>',
  },
  {
    name: 'an HTML comment',
    source: 'a <!-- b --> c',
    expected: '<span>a  c</span>',
  },
  {
    name: 'a self-closing element',
    source: '<br/>\n\na <img src="/a.png" alt="b"/> c',
    expected:
      '<div><br></br><p>a <img src="/a.png" alt="b"></img> c</p>\n</div>',
  },
  {
    name: 'an inline HTML element',
    source: 'a <b class="c">**d**</b> e',
    expected: '<span>a <b className="c"><strong>d</strong></b> e</span>',
  },
  {
    name: 'an anchor whose text is a URL',
    source: '<a href="/a">https://b.c</a> https://d.e',
    expected:
      '<span><a href="/a">https://b.c</a> <a href="https://d.e">https://d.e</a></span>',
  },
  {
    name: 'an HTML block holding markdown',
    source: '<div>\n\n# a\n\n- b\n\n</div>\n',
    expected: '<div>\n<h1 id="a">a</h1><ul><li>b</li></ul></div>',
  },
  {
    name: 'the verbatim content of pre, script and style',
    source: '<pre>\n**a**\n</pre>\n\n<style>\n.a { b: c }\n</style>\n',
    expected: '<div><pre>**a**\n</pre><style>.a { b: c }\n</style></div>',
  },
  {
    name: 'HTML attributes mapped to props',
    source:
      '<input tabindex="1" readonly maxlength="3" aria-label="a" data-b-c="d" for="e" accept-charset="f"/>',
    expected:
      '<span><input tabIndex="1" readOnly="true" maxLength="3" aria-label="a" data-b-c="d" htmlFor="e" acceptCharset="f"></input></span>',
  },
  {
    name: 'boolean and expression attributes',
    source: '<Tab a b={true} c="false" d={1} e=\'f\' />',
    expected:
      '<span><Tab a="true" b="true" c="false" d="1" e="f"></Tab></span>',
  },
  {
    name: 'a style attribute',
    source:
      '<p style="color: red; font-size: 2em; background-image: url(\'a;b.png\'); --x: 1">a</p>',
    expected:
      '<span><p style="{"color":"red","fontSize":"2em","backgroundImage":"url(\'a;b.png\')","-X":"1"}">a</p></span>',
  },
  {
    name: 'a style attribute that runs code',
    source: '<p style="background: url(javascript:x)">a</p>',
    expected: '<span><p style="{"background":null}">a</p></span>',
  },
  {
    name: 'a custom component',
    source: '<Tab label="a">\n\n**b**\n\n</Tab>\n',
    expected: '<Tab label="a">\n<p><strong>b</strong></p>\n</Tab>',
  },
  {
    name: 'a component nested in itself',
    source: '<Box>\n<Box>\na\n</Box>\nb\n</Box>\n',
    expected: '<Box><Box>a\n</Box><p>b</p>\n</Box>',
  },
  {
    name: 'an unclosed element as text',
    source: '<div>a',
    expected: '<span><div></div>a</span>',
  },
  {
    name: 'tabs and carriage returns',
    source: '-\ta\r\n-\tb\r\n',
    expected: '<ul><li>a</li><li>b</li></ul>',
  },
  {
    name: 'front matter',
    source: '---\ntitle: a\n---\n\n# b',
    expected: '<h1 id="b">b</h1>',
  },
  {
    name: 'duplicated headings',
    source: '# a\n\n# a\n\n# a',
    expected:
      '<div><h1 id="a">a</h1><h1 id="a-1">a</h1><h1 id="a-2">a</h1></div>',
  },
  {
    name: 'a heading with accents and punctuation',
    source: '# Éléments, ça & là !',
    expected: '<h1 id="elements-ca--la-">Éléments, ça & là !</h1>',
  },
  {
    name: 'a heading without sluggable text',
    source: '# !!!',
    expected: '<h1 id="section">!!!</h1>',
  },
  {
    name: 'a closing sequence of hashes',
    source: '## a ##',
    expected: '<h2 id="a">a</h2>',
  },
  {
    name: 'a heading without a space',
    source: '#a',
    expected: '<h1 id="a">a</h1>',
  },
  {
    name: 'a paragraph interrupted by a list',
    source: 'a\n- b\n',
    expected: '<div><p>a</p><ul><li>b</li></ul></div>',
  },
  {
    name: 'a whitespace-only source',
    source: '  \n ',
    expected: '<div></div>',
  },
  {
    name: 'an empty source',
    source: '',
    expected: '<span></span>',
  },
];

const optionCases: SyntaxCase[] = [
  {
    name: 'forceInline keeps block syntax as text',
    source: '# a',
    options: { forceInline: true },
    expected: '<span># a</span>',
  },
  {
    name: 'forceBlock wraps inline content in a paragraph',
    source: 'a',
    options: { forceBlock: true },
    expected: '<p>a</p>\n',
  },
  {
    name: 'forceWrapper wraps a single child',
    source: '# a',
    options: { forceWrapper: true },
    expected: '<div><h1 id="a">a</h1></div>',
  },
  {
    name: 'wrapper replaces the outer element',
    source: '# a\n\n# b',
    options: { wrapper: 'article' },
    expected: '<article><h1 id="a">a</h1><h1 id="b">b</h1></article>',
  },
  {
    name: 'preserveFrontmatter keeps the front matter',
    source: '---\ntitle: a\n---\n\n# b',
    options: { preserveFrontmatter: true },
    expected: '<div><p>---\ntitle: a\n---</p>\n<h1 id="b">b</h1></div>',
  },
  {
    name: 'disableAutoLink keeps bare URLs as text',
    source: 'a https://a.b',
    options: { disableAutoLink: true },
    expected: '<span>a https://a.b</span>',
  },
  {
    name: 'disableParsingRawHTML keeps elements as text',
    source: 'a <b>c</b>\n\n<div>\n\nd\n\n</div>\n',
    options: { disableParsingRawHTML: true },
    expected:
      '<div><p>a <b>c</b></p>\n<p><div></p>\n<p>d</p>\n<p></div></p>\n</div>',
  },
  {
    name: 'enforceAtxHeadings needs a space after the hashes',
    source: '#a\n\n# b',
    options: { enforceAtxHeadings: true },
    expected: '<div><p>#a</p>\n<h1 id="b">b</h1></div>',
  },
  {
    name: 'tagfilter drops unsafe elements',
    source: 'a <script>b</script> <IFRAME src="/c"></IFRAME> <b>d</b>',
    options: { tagfilter: true },
    expected: '<span>a   <b>d</b></span>',
  },
];

let warn: ReturnType<typeof spyOn>;

beforeEach(() => {
  // The sanitizer reports every URL it drops
  warn = spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  warn.mockRestore();
});

describe('markdown syntax', () => {
  for (const { name, source, expected } of syntaxCases) {
    it(`renders ${name}`, () => {
      expect(compile(source, context)).toBe(expected);
    });

    it(`renders ${name} from a parsed tree`, () => {
      expect(renderMarkdownAst(parseMarkdown(source, context), context)).toBe(
        expected
      );
    });
  }
});

describe('markdown options', () => {
  for (const { name, source, options, expected } of optionCases) {
    it(name, () => {
      expect(compile(source, context, options)).toBe(expected);
    });
  }

  it('renderRule replaces the output of a rule', () => {
    const renderRule: MarkdownOptions['renderRule'] = (next, node) =>
      'text' in node && node.text === 'b' ? '[b]' : next();

    expect(compile('a **b**', context, { renderRule })).toBe(
      '<span>a <strong>[b]</strong></span>'
    );
  });
});

describe('markdown context', () => {
  it('lets renderRule render children once the document is rendered', () => {
    let renderLater = (): unknown => undefined;
    const source = '**[a][r]**\n\n[r]: /b\n';
    const renderRule: MarkdownOptions['renderRule'] = (
      next,
      node,
      renderChildren,
      state
    ) => {
      if (node.type === RuleType.textBolded && 'children' in node) {
        renderLater = () => renderChildren(node.children ?? [], state);
      }

      return next();
    };

    compile(source, context, { renderRule });

    expect(renderLater()).toEqual(['<a href="/b">a</a>']);
  });

  it('resolves components by exact, case-insensitive and nested name', () => {
    const components = { h1: 'title', tab: 'panel', Ui: { Box: 'box' } };
    const source = '# a\n\n<Tab>\n\nb\n\n</Tab>\n\n<Ui.Box>c</Ui.Box>\n';

    expect(compile(source, { ...context, components })).toBe(
      '<div><title id="a">a</title><panel>\n<p>b</p>\n</panel><box>c</box></div>'
    );
  });

  it('passes the tag and the attribute to a custom sanitizer', () => {
    const calls: unknown[][] = [];
    const sanitizer = (...parameters: [string, string, string]) => {
      calls.push(parameters);
      return '/safe';
    };

    expect(
      compile('[a](/b) ![c](/d) <a href="/e">f</a>', { ...context, sanitizer })
    ).toBe(
      '<span><a href="/safe">a</a> <img alt="c" src="/safe"></img> <a href="/safe">f</a></span>'
    );
    expect(calls).toEqual([
      ['/e', 'a', 'href'],
      ['/b', 'a', 'href'],
      ['/d', 'img', 'src'],
    ]);
  });

  it('uses a custom slugify and custom entities', () => {
    expect(
      compile('# a &copy;', {
        ...context,
        slugify: (input) => `id-${input.length}`,
        namedCodesToUnicode: { copy: '©' },
      })
    ).toBe('<h1 id="id-8">a ©</h1>');
  });

  it('follows the context of each call when the options stay the same', () => {
    const render = (tag: string) =>
      compile('# a', { ...context, components: { h1: tag } });

    expect(render('first')).toBe('<first id="a">a</first>');
    expect(render('second')).toBe('<second id="a">a</second>');
    expect(compile('# a', context)).toBe('<h1 id="a">a</h1>');
  });

  it('keeps the state of a document while a component compiles another', () => {
    const runtime: MarkdownRuntime = {
      createElement: (type, props, ...children) =>
        typeof type === 'function'
          ? type()
          : stringRuntime.createElement(type, props, ...children),
    };
    const components = {
      Nested: () =>
        compile(
          '# a\n\n[x][r]\n\n[r]: /inner\n',
          { runtime },
          { disableAutoLink: true }
        ),
    };

    expect(
      compile('# a\n\n<Nested/>\n\n[x][r]\n\n[r]: /outer\n', {
        runtime,
        components,
      })
    ).toBe(
      '<div><h1 id="a">a</h1><div><h1 id="a">a</h1><p><a href="/inner">x</a></p>\n</div><p><a href="/outer">x</a></p>\n</div>'
    );
  });

  it('restores the document after a component throws', () => {
    const runtime: MarkdownRuntime = {
      createElement: () => {
        throw new Error('render');
      },
    };

    expect(() => compile('# a', { runtime })).toThrow('render');
    expect(compile('# a', context)).toBe('<h1 id="a">a</h1>');
  });

  it('rejects a source that is not a string', () => {
    const error = spyOn(console, 'error').mockImplementation(() => {});

    expect(() => compile(1 as unknown as string, context)).toThrow(
      'the first argument must be a string'
    );
    error.mockRestore();
  });
});

describe('markdown URL sanitization', () => {
  const unsafeSources = [
    '<a HREF="javascript:a">b</a>',
    '<button formaction="javascript:a">b</button>',
    '<button formAction="javascript:a">b</button>',
    '<a xlink:href="javascript:a">b</a>',
    '<a href={javascript:a}>b</a>',
    '<object data="data:text/html,a">b</object>',
    '<a href="java\nscript:a">b</a>',
    '[b](https://a.b/?c=javascript:a)',
  ];

  for (const source of unsafeSources) {
    it(`drops the URL of ${JSON.stringify(source)}`, () => {
      expect(compile(source, context)).not.toMatch(/script:|data:/);
    });
  }

  it('keeps the safe URLs as written', () => {
    for (const url of [
      'https://a.b/c?d=e#f',
      'mailto:a@b.c',
      'tel:+33',
      '/a%20b',
      'https://a.b:80/c',
      'data:image/png;base64,a',
    ]) {
      expect(compile(`[a](${url})`, context)).toContain(`href="${url}"`);
    }
  });
});

describe('markdown footnotes', () => {
  it('renders the definitions in a footer', () => {
    expect(compile('a[^1]\n\n[^1]: The **note**.\n', context)).toBe(
      '<div><p>a<a href="#1"><sup>1</sup></a></p>\n<footer><div id="1">1: The <strong>note</strong>.</div></footer></div>'
    );
  });

  it('renders the definitions of a parsed tree', () => {
    const source = 'a[^a] b[^b]\n\n[^a]: first\n[^b]: second\n';

    expect(renderMarkdownAst(parseMarkdown(source, context), context)).toBe(
      compile(source, context)
    );
    expect(parseMarkdown(source, context).footnotes).toHaveLength(2);
  });
});
