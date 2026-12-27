import { describe, expect, it } from 'bun:test';
import {
  findClosestSlot,
  findPointerTarget,
  getAutoScrollSpeed,
  moveToIndex,
} from './sortableGeometry';

describe('findClosestSlot', () => {
  const inside = { x: 20, y: 100 };
  const after = { x: 0, y: 100 };
  const below = { x: 0, y: 140 };
  const slots = [inside, after, below];

  it('picks the row by height, and the level sideways', () => {
    expect(findClosestSlot(slots, { x: 0, y: 105 })).toBe(after);
    expect(findClosestSlot(slots, { x: 18, y: 105 })).toBe(inside);
    expect(findClosestSlot(slots, { x: 0, y: 125 })).toBe(below);
    expect(findClosestSlot([], { x: 0, y: 0 })).toBeUndefined();
  });

  it('stays on the open slot around the middle', () => {
    expect(findClosestSlot(slots, { x: 0, y: 121 }, after)).toBe(after);
    expect(findClosestSlot(slots, { x: 0, y: 121 }, below)).toBe(below);
  });
});

describe('findPointerTarget', () => {
  const bounds = [
    { itemId: 'a', top: 0, bottom: 100 },
    { itemId: 'b', top: 140, bottom: 240 },
  ];

  it('inserts at the edges and between items, joins in the middle', () => {
    const find = (pointerY: number) =>
      findPointerTarget(bounds, pointerY, () => true);

    expect(find(10)).toEqual({ kind: 'insert', index: 0 });
    expect(find(50)).toEqual({ kind: 'merge', itemId: 'a' });
    expect(find(90)).toEqual({ kind: 'insert', index: 1 });
    expect(find(120)).toEqual({ kind: 'insert', index: 1 });
    expect(find(500)).toEqual({ kind: 'insert', index: 2 });
  });

  it('never joins an item that refuses it', () => {
    const find = (pointerY: number) =>
      findPointerTarget(bounds, pointerY, () => false);

    expect(find(49)).toEqual({ kind: 'insert', index: 0 });
    expect(find(50)).toEqual({ kind: 'insert', index: 1 });
  });
});

describe('getAutoScrollSpeed', () => {
  it('scrolls close to the edges only', () => {
    const area = { top: 0, bottom: 400 };

    expect(getAutoScrollSpeed(200, area)).toBe(0);
    expect(getAutoScrollSpeed(10, area)).toBeLessThan(0);
    expect(getAutoScrollSpeed(390, area)).toBeGreaterThan(0);
    expect(getAutoScrollSpeed(900, area)).toBe(16);
  });
});

describe('moveToIndex', () => {
  it('counts the index without the moved item', () => {
    expect(moveToIndex(['a', 'b', 'c'], 'a', 1)).toEqual(['b', 'a', 'c']);
    expect(moveToIndex(['a', 'b', 'c'], 'c', 0)).toEqual(['c', 'a', 'b']);
    expect(moveToIndex(['a', 'b'], 'x', 0)).toEqual(['a', 'b']);
  });
});
