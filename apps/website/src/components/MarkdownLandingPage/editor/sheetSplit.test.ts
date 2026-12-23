import { describe, expect, it } from 'bun:test';
import { getKeyboardShare, getPointerShare } from './sheetSplit';

describe('getPointerShare', () => {
  const sheet = { sheetLeft: 100, sheetWidth: 1000 };

  it('follows the pointer from the start side', () => {
    expect(getPointerShare({ ...sheet, pointerX: 500, isRTL: false })).toBe(40);
    expect(getPointerShare({ ...sheet, pointerX: 500, isRTL: true })).toBe(60);
  });

  it('stays within its bounds', () => {
    expect(getPointerShare({ ...sheet, pointerX: 0, isRTL: false })).toBe(25);
    expect(getPointerShare({ ...sheet, pointerX: 2000, isRTL: false })).toBe(
      75
    );
  });
});

describe('getKeyboardShare', () => {
  it('moves by steps, mirrored in right-to-left', () => {
    expect(getKeyboardShare('ArrowRight', 50, false)).toBe(55);
    expect(getKeyboardShare('ArrowRight', 50, true)).toBe(45);
    expect(getKeyboardShare('ArrowRight', 75, false)).toBe(75);
  });

  it('jumps to the bounds and ignores other keys', () => {
    expect(getKeyboardShare('Home', 50, false)).toBe(25);
    expect(getKeyboardShare('End', 50, false)).toBe(75);
    expect(getKeyboardShare('a', 50, false)).toBeNull();
  });
});
