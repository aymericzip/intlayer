import { describe, expect, it } from 'bun:test';
import {
  getSpinnerSquares,
  SPINNER_SIZE,
  WAVE_DURATION,
} from './spinner.utils';

describe('getSpinnerSquares', () => {
  const squares = getSpinnerSquares();

  it('fills the view box with distinct squares', () => {
    expect(new Set(squares.map(({ x, y }) => `${x},${y}`)).size).toBe(16);

    for (const { x, y } of squares) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(SPINNER_SIZE);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(SPINNER_SIZE);
    }
  });

  it('has every square already animated on the first frame', () => {
    for (const { begin } of squares) {
      expect(begin).toBeLessThan(0);
      expect(begin).toBeGreaterThanOrEqual(-WAVE_DURATION);
    }
  });

  it('moves the wave from the bottom left to the top right', () => {
    const topRight = squares[3];
    const bottomLeft = squares[12];

    expect(bottomLeft?.begin).toBeLessThan(topRight?.begin ?? -Infinity);
  });
});
