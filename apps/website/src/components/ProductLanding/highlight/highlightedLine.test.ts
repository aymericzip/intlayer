import { describe, expect, it } from 'bun:test';
import { sliceLine } from './highlightedLine';

const line = [
  { content: 'fr: ', style: { '--shiki-light': 'red' } },
  { content: '"Bonjour"', style: { '--shiki-light': 'blue' } },
  { content: ',' },
];

describe('sliceLine', () => {
  it('cuts the tokens on the edges and keeps their colours', () => {
    expect(sliceLine(line, 2, 12)).toEqual([
      { content: ': ', style: { '--shiki-light': 'red' } },
      { content: '"Bonjour', style: { '--shiki-light': 'blue' } },
    ]);
  });

  it('returns the whole line, or nothing past its end', () => {
    expect(sliceLine(line, 0, 14)).toEqual(line);
    expect(sliceLine(line, 14, 20)).toEqual([]);
  });
});
