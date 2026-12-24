import { describe, expect, it } from 'bun:test';
import {
  getAppearanceProgress,
  getCellSize,
  getLightLevel,
  getNumberPlacement,
  isNumberSquare,
  NUMBER_COLUMN_COUNT,
  NUMBER_ROW_COUNT,
  TEXT_TOP_RATIO,
} from './notFoundPattern.utils';

describe('getNumberPlacement', () => {
  it.each([320, 390, 768, 1024, 1440])(
    'keeps the number inside of a page %ipx wide, above the text',
    (width) => {
      const cellSize = getCellSize(width);
      const columnCount = Math.ceil(width / cellSize);
      const rowCount = Math.ceil(640 / cellSize);
      const { firstColumn, firstRow } = getNumberPlacement({
        columnCount,
        rowCount,
        cellSize,
      });

      expect(firstColumn).toBeGreaterThanOrEqual(0);
      expect(firstColumn + NUMBER_COLUMN_COUNT).toBeLessThanOrEqual(
        columnCount
      );
      expect(firstRow).toBeGreaterThanOrEqual(0);
      expect((firstRow + NUMBER_ROW_COUNT) * cellSize).toBeLessThan(
        640 * TEXT_TOP_RATIO
      );
    }
  );
});

describe('isNumberSquare', () => {
  it('draws the strokes and leaves the holes empty', () => {
    expect(isNumberSquare(0, 0)).toBe(true);
    expect(isNumberSquare(6, 0)).toBe(false);
    expect(isNumberSquare(24, 10)).toBe(false);
  });

  it('is empty outside of the number', () => {
    expect(isNumberSquare(-1, 0)).toBe(false);
    expect(isNumberSquare(0, -1)).toBe(false);
    expect(isNumberSquare(NUMBER_COLUMN_COUNT, 0)).toBe(false);
    expect(isNumberSquare(0, NUMBER_ROW_COUNT)).toBe(false);
  });
});

describe('getLightLevel', () => {
  it('lights the squares near the light only', () => {
    expect(getLightLevel(0, NUMBER_ROW_COUNT / 2, 0)).toBeGreaterThan(0.8);
    expect(getLightLevel(NUMBER_COLUMN_COUNT, 0, 0)).toBe(0);
  });
});

describe('getAppearanceProgress', () => {
  it('stays in [0, 1]', () => {
    expect(getAppearanceProgress(-100)).toBe(0);
    expect(getAppearanceProgress(200)).toBeGreaterThan(0.4);
    expect(getAppearanceProgress(5000)).toBe(1);
  });
});
