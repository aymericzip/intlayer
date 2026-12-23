import { describe, expect, it } from 'bun:test';
import { getBlockEnds, insertBlock } from './insertBlock';

describe('getBlockEnds', () => {
  it('reads a code fence with blank lines as one block', () => {
    const source = '# Title\n\n```js\na\n\nb\n```\n\nEnd';

    expect(getBlockEnds(source).map((end) => source.slice(0, end))).toEqual([
      '# Title',
      '# Title\n\n```js\na\n\nb\n```',
      source,
    ]);
  });

  it('finds nothing in an empty page', () => {
    expect(getBlockEnds('\n\n')).toEqual([]);
  });
});

describe('insertBlock', () => {
  const source = '# Title\n\nFirst\n\nLast';

  it('appends without a caret', () => {
    expect(insertBlock(source, 'New', null).source).toBe(`${source}\n\nNew`);
  });

  it('inserts after the block of the caret and returns its range', () => {
    const inserted = insertBlock(source, 'New', 2);

    expect(inserted.source).toBe('# Title\n\nNew\n\nFirst\n\nLast');
    expect(inserted.source.slice(inserted.start, inserted.end)).toBe('New');
  });

  it('never splits a code fence', () => {
    const fence = '```\na\n\nb\n```';

    expect(insertBlock(`${fence}\n\nEnd`, 'New', 6).source).toBe(
      `${fence}\n\nNew\n\nEnd`
    );
  });

  it('fills an empty page', () => {
    expect(insertBlock('', 'New', 0)).toEqual({
      source: 'New',
      start: 0,
      end: 3,
    });
  });
});
