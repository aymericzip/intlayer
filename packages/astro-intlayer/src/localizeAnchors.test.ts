// @vitest-environment node

import { describe, expect, it } from 'bun:test';
import { LOCALIZE_ANCHOR_HREF_NAME, localizeAnchors } from './localizeAnchors';

const RUNTIME_IMPORT = `import { localizeAnchorHref as ${LOCALIZE_ANCHOR_HREF_NAME} } from 'astro-intlayer/navigation/runtime';`;

/** Offsets of every `<a` of `source`, as the Astro compiler reports them. */
const findAnchorStarts = (source: string): number[] =>
  [...source.matchAll(/<a[\s/>]/g)].map((match) => match.index);

/** Rewritten source of `source`, or `undefined` when it is kept. */
const rewrite = (source: string): string | undefined =>
  localizeAnchors(source, findAnchorStarts(source))?.code;

/** The rewritten `href` of the single `<a>` of a template without frontmatter. */
const rewriteTemplate = (template: string): string | undefined =>
  rewrite(template)?.replace(`---\n${RUNTIME_IMPORT}\n---\n`, '');

const localized = (argumentsSource: string): string =>
  `href={${LOCALIZE_ANCHOR_HREF_NAME}(${argumentsSource})}`;

describe('localizeAnchors', () => {
  it('localizes a written absolute path', () => {
    expect(rewriteTemplate('<a href="/about">About</a>')).toBe(
      `<a ${localized('"/about"')}>About</a>`
    );
  });

  it('localizes expressions, template literals and shorthands', () => {
    expect(rewriteTemplate('<a href={`/blog/${slug}`}>Post</a>')).toBe(
      `<a ${localized('(`/blog/${slug}`)')}>Post</a>`
    );
    expect(rewriteTemplate('<a href=`/blog/${slug}`>Post</a>')).toBe(
      `<a ${localized('`/blog/${slug}`')}>Post</a>`
    );
    expect(rewriteTemplate('<a {href}>Post</a>')).toBe(
      `<a ${localized('href')}>Post</a>`
    );
    expect(rewriteTemplate('<a href=/about>About</a>')).toBe(
      `<a ${localized('"/about"')}>About</a>`
    );
  });

  it('passes hreflang, so links to another language keep it', () => {
    expect(
      rewriteTemplate('<a href={url} hreflang={localeItem}>Français</a>')
    ).toBe(
      `<a ${localized('(url), (localeItem)')} hreflang={localeItem}>Français</a>`
    );
    expect(rewriteTemplate('<a hreflang="fr" href="/about">À propos</a>')).toBe(
      `<a hreflang="fr" ${localized('"/about", "fr"')}>À propos</a>`
    );
  });

  it('keeps written values other than absolute paths', () => {
    expect(rewrite('<a href="#faq">FAQ</a>')).toBeUndefined();
    expect(rewrite('<a href="https://example.com">Site</a>')).toBeUndefined();
    expect(rewrite('<a href="//cdn.example.com/x">CDN</a>')).toBeUndefined();
    expect(rewrite('<a href="mailto:me@example.com">Mail</a>')).toBeUndefined();
    expect(rewrite('<a href="../about">Up</a>')).toBeUndefined();
    expect(rewrite('<a href="/a?b=1&lt;2">Escaped</a>')).toBeUndefined();
  });

  it('decodes &amp; in written values', () => {
    expect(rewriteTemplate('<a href="/search?a=1&amp;b=2">Search</a>')).toBe(
      `<a ${localized('"/search?a=1&b=2"')}>Search</a>`
    );
  });

  it('keeps downloads, spreads without href and anchors without href', () => {
    expect(
      rewrite('<a href="/report.pdf" download>Report</a>')
    ).toBeUndefined();
    expect(rewrite('<a {...attributes}>Link</a>')).toBeUndefined();
    expect(rewrite('<a name="top"></a>')).toBeUndefined();
  });

  it('reads expressions holding braces, strings and comments', () => {
    const template =
      '<a href={item.href ?? "/{x}"} title={`a } b`} data-x={/* } */ 1}>Link</a>';

    expect(rewriteTemplate(template)).toBe(
      `<a ${localized('(item.href ?? "/{x}")')} title={\`a } b\`} data-x={/* } */ 1}>Link</a>`
    );
  });

  it('imports the runtime in the existing frontmatter, keeping line numbers', () => {
    const source = '---\nconst url = "/about";\n---\n<a href={url}>About</a>\n';

    expect(rewrite(source)).toBe(
      `---\n${RUNTIME_IMPORT} const url = "/about";\n---\n<a ${localized('(url)')}>About</a>\n`
    );
    expect(rewrite('---\n---\n<a href="/">Home</a>')).toBe(
      `---\n${RUNTIME_IMPORT}\n---\n<a ${localized('"/"')}>Home</a>`
    );
  });

  it('returns a source map of the rewrite', () => {
    const result = localizeAnchors(
      '<a href="/about">About</a>',
      [0],
      'Page.astro'
    );

    expect(result?.map.sources).toEqual(['Page.astro']);
  });

  it('leaves an <a> written inside a rewritten href to its expression', () => {
    const source = '<a href={render(<a href="/x" />)}>Link</a>';

    expect(rewriteTemplate(source)).toBe(
      `<a ${localized('(render(<a href="/x" />))')}>Link</a>`
    );
  });
});
