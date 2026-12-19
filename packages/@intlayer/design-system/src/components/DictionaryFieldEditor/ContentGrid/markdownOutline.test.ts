// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import { countMarkdownWords, getMarkdownOutline } from './markdownOutline';

describe('getMarkdownOutline', () => {
  it('lists headings with their level', () => {
    expect(
      getMarkdownOutline('# Title\n\nText\n\n## Sub **bold** ##\n### Third')
    ).toEqual([
      { level: 1, text: 'Title', lineIndex: 0 },
      { level: 2, text: 'Sub bold', lineIndex: 4 },
      { level: 3, text: 'Third', lineIndex: 5 },
    ]);
  });

  it('ignores fenced code and front matter', () => {
    const markdown = [
      '---',
      'key: doc',
      '# not a heading',
      '---',
      '# Real',
      '```md',
      '# Inside code',
      '```',
      '#NoSpace',
    ].join('\n');

    expect(getMarkdownOutline(markdown).map((heading) => heading.text)).toEqual(
      ['Real']
    );
  });

  it('keeps link text', () => {
    expect(getMarkdownOutline('## See [the docs](https://x.y)')[0]?.text).toBe(
      'See the docs'
    );
  });
});

describe('countMarkdownWords', () => {
  it('counts words without markup', () => {
    expect(countMarkdownWords('# Title\n\n**Hello** world - 42')).toBe(4);
    expect(countMarkdownWords('```js\nconst a = 1\n```\nDone')).toBe(1);
    expect(countMarkdownWords('')).toBe(0);
  });
});
