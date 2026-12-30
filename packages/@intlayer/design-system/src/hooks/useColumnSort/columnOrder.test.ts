import { describe, expect, it } from 'bun:test';
import {
  applyColumnOrder,
  getColumnDropIndex,
  getColumnShifts,
  reorderColumns,
} from './columnOrder';

describe('reorderColumns', () => {
  it('keeps the place of the columns left out', () => {
    expect(
      reorderColumns(['a', 'hidden', 'b', 'c'], ['c', 'a', 'b', 'unknown'])
    ).toEqual(['c', 'hidden', 'a', 'b']);
  });
});

describe('applyColumnOrder', () => {
  it('keeps the pinned columns, appends the new ones, drops the removed', () => {
    expect(
      applyColumnOrder(
        ['selection', 'a', 'b', 'new', 'actions'],
        ['b', 'removed', 'a', 'actions'],
        ['selection', 'actions']
      )
    ).toEqual(['selection', 'b', 'a', 'new', 'actions']);
  });
});

describe('getColumnDropIndex', () => {
  const sizes = [100, 200, 50];

  it('passes a column once its middle is crossed', () => {
    expect(getColumnDropIndex(sizes, 0, 100)).toBe(0);
    expect(getColumnDropIndex(sizes, 0, 101)).toBe(1);
    expect(getColumnDropIndex(sizes, 0, 226)).toBe(2);
    expect(getColumnDropIndex(sizes, 2, -101)).toBe(1);
    expect(getColumnDropIndex(sizes, 2, -1000)).toBe(0);
  });
});

describe('getColumnShifts', () => {
  it('moves the crossed columns by the width of the dragged one', () => {
    expect(getColumnShifts([100, 200, 50], 0, 2)).toEqual([250, -100, -100]);
    expect(getColumnShifts([100, 200, 50], 2, 1)).toEqual([0, 50, -200]);
    expect(getColumnShifts([100, 200, 50], 1, 1)).toEqual([0, 0, 0]);
  });
});
