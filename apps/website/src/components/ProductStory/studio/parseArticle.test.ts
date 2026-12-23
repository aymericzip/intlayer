import { describe, expect, it } from 'bun:test';
import { parseArticle } from './parseArticle';

describe('parseArticle', () => {
  it('reads one block per line', () => {
    expect(
      parseArticle('# Title\n\nText\n\n![Chair](/chair.webp)\n\n- First')
    ).toEqual([
      { type: 'heading', text: 'Title' },
      { type: 'paragraph', text: 'Text' },
      { type: 'image', text: 'Chair', path: '/chair.webp' },
      { type: 'item', text: 'First' },
    ]);
  });

  it('leaves out an image still being typed', () => {
    expect(parseArticle('# Title\n![Chair](/ch')).toEqual([
      { type: 'heading', text: 'Title' },
    ]);
  });

  it('returns nothing before the first character', () => {
    expect(parseArticle('')).toEqual([]);
  });
});
