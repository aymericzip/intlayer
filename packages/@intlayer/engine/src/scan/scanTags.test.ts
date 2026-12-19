import { describe, expect, it } from 'bun:test';
import {
  extractAnchors,
  extractVisibleTextStrings,
  extractTitle,
} from './parseHtml';
import {
  findElements,
  findOpeningTags,
  replaceComments,
  replaceElements,
  replaceTags,
} from './scanTags';
import { parseSitemap } from './sitemap';

/** Milliseconds a call takes. */
const measure = (run: () => unknown): number => {
  const startTime = performance.now();
  run();
  return performance.now() - startTime;
};

/** ~1 MB of openings that never close: quadratic for a backtracking regex. */
const UNCLOSED_INPUTS = [
  '<script'.repeat(150_000),
  '<style'.repeat(150_000),
  '<a '.repeat(300_000),
  '<meta'.repeat(150_000),
  '<title>'.repeat(150_000),
  '<!--'.repeat(250_000),
  '<url><loc>'.repeat(100_000),
];

describe('scanTags', () => {
  it('finds opening tags with a word boundary after the name', () => {
    expect(
      findOpeningTags('<meta a="1"><metadata><META b>', 'meta').map(
        ({ attributes }) => attributes
      )
    ).toEqual([' a="1"', ' b']);
  });

  it('finds elements up to their first closing tag', () => {
    expect(
      findElements('<a href="/x">one <b>two</b></a> <a>three</A >', 'a').map(
        ({ attributes, content }) => [attributes, content]
      )
    ).toEqual([
      [' href="/x"', 'one <b>two</b>'],
      ['', 'three'],
    ]);
  });

  it('stops at an opening that never closes', () => {
    expect(findOpeningTags('<meta a><meta b', 'meta')).toHaveLength(1);
    expect(findElements('<a>x</a><a>y', 'a')).toHaveLength(1);
  });

  it('replaces elements, comments and tags like the former regexes', () => {
    expect(
      replaceElements('a<script>x</script>b<script>c', 'script', ' ')
    ).toBe('a b<script>c');
    expect(replaceComments('a<!-- x -->b<!-- c', ' ')).toBe('a b<!-- c');
    expect(replaceTags('a<b>c<>d<<e>f<g', '|')).toBe('a|c<>d|f<g');
  });

  it.each(UNCLOSED_INPUTS.map((input) => [input.slice(0, 12), input]))(
    'scans %s… in linear time',
    (_label, input) => {
      const elapsed = measure(() => {
        extractVisibleTextStrings(input);
        extractAnchors(input);
        extractTitle(input);
        parseSitemap(input);
      });

      expect(elapsed).toBeLessThan(1000);
    }
  );
});
