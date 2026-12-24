import { describe, expect, it } from 'bun:test';
import { getRevealOffset } from './useRevealActiveNavItem';

const container = { top: 100, bottom: 700, height: 600 };

describe('getRevealOffset', () => {
  it('does not scroll when the item is already visible', () => {
    expect(
      getRevealOffset(container, { top: 300, bottom: 330, height: 30 })
    ).toBe(0);
  });

  it('centers an item below the visible area', () => {
    expect(
      getRevealOffset(container, { top: 1385, bottom: 1415, height: 30 })
    ).toBe(1000);
  });

  it('centers an item above the visible area', () => {
    expect(
      getRevealOffset(container, { top: -615, bottom: -585, height: 30 })
    ).toBe(-1000);
  });

  it('reveals an item covered by the edge fade', () => {
    expect(
      getRevealOffset(container, { top: 665, bottom: 695, height: 30 })
    ).toBe(280);
  });
});
