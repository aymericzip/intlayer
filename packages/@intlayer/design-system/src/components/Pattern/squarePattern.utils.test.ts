import { describe, expect, it } from 'bun:test';
import {
  getBandOpacity,
  getPointerLevel,
  getRestingLevel,
  getSideVisibility,
  getSquareClearing,
  getSquareGrowth,
  getSquareSparkle,
} from './squarePattern.utils';

describe('squarePattern utils', () => {
  it('draws the same irregularities on every redraw', () => {
    expect(getSquareSparkle(12, 7)).toBe(getSquareSparkle(12, 7));
    expect(getSquareSparkle(12, 7)).not.toBe(getSquareSparkle(13, 7));
  });

  it('leaves the center and the top empty at rest', () => {
    expect(getRestingLevel(0.5, 1)).toBe(0);
    expect(getRestingLevel(0, 0)).toBe(0);
    expect(getRestingLevel(0, 1)).toBeCloseTo(getRestingLevel(1, 1));
    expect(getRestingLevel(1, 1)).toBeGreaterThan(getRestingLevel(0.8, 0.8));
  });

  it('fades the pointer level out until the radius', () => {
    expect(getPointerLevel(0, 100)).toBe(1);
    expect(getPointerLevel(50, 100)).toBeCloseTo(0.5);
    expect(getPointerLevel(100, 100)).toBe(0);
    expect(getPointerLevel(500, 100)).toBe(0);
  });

  it('grows the squares with the level, up to their full size', () => {
    expect(getSquareGrowth(0)).toBeCloseTo(0.22);
    expect(getSquareGrowth(0.1)).toBeLessThan(getSquareGrowth(0.3));
    expect(getSquareGrowth(0.8)).toBe(1);
  });

  it('keeps the other side of the pattern blank', () => {
    expect(getSideVisibility('both', 0)).toBe(1);
    expect(getSideVisibility('end', 0.4)).toBe(0);
    expect(getSideVisibility('end', 0.8)).toBe(1);
    expect(getSideVisibility('start', 0.2)).toBe(1);
    expect(getSideVisibility('start', 0.6)).toBe(0);
  });

  it('makes the title band denser at the bottom right', () => {
    expect(getBandOpacity(3, 3, 1, 1)).toBeGreaterThan(
      getBandOpacity(3, 3, 0.3, 1)
    );
    expect(getBandOpacity(3, 3, 0.5, 1)).toBeGreaterThan(
      getBandOpacity(3, 3, 0.5, 0.3)
    );
  });

  it('removes some squares under the pointer and lightens the others', () => {
    const clearings = Array.from({ length: 200 }, (_, column) =>
      getSquareClearing(column, 0)
    );
    expect(new Set(clearings)).toEqual(new Set([0.7, 1]));
  });
});
