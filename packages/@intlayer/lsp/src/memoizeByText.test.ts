import { describe, expect, it } from 'bun:test';
import { memoizeByText } from './memoizeByText';

describe('memoizeByText', () => {
  it('computes each text once and evicts the least recently used', () => {
    const computedTexts: string[] = [];
    const measure = memoizeByText((text) => {
      computedTexts.push(text);
      return text.length;
    }, 2);

    for (const text of ['a', 'b', 'a', 'c', 'a', 'b']) measure(text);

    // `c` evicts `b`, not the `a` just read
    expect(computedTexts).toEqual(['a', 'b', 'c', 'b']);
  });

  it('keeps empty results', () => {
    let computeCount = 0;
    const compute = memoizeByText(() => {
      computeCount++;
      return null;
    }, 2);

    compute('');
    compute('');

    expect(computeCount).toBe(1);
  });
});
