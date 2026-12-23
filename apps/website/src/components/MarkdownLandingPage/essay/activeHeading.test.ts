import { describe, expect, it } from 'bun:test';
import { getActiveHeadingId } from './activeHeading';

const positions = [
  { id: 'first', top: -400 },
  { id: 'second', top: 200 },
  { id: 'third', top: 900 },
];

describe('getActiveHeadingId', () => {
  it('returns the last title above the reading line', () => {
    expect(getActiveHeadingId(positions, 300)).toBe('second');
    expect(getActiveHeadingId(positions, 100)).toBe('first');
  });

  it('starts on the first title before the text is reached', () => {
    expect(getActiveHeadingId(positions, -500)).toBe('first');
    expect(getActiveHeadingId([], 300)).toBe('');
  });
});
