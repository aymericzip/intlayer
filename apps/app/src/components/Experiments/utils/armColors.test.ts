import { describe, expect, it } from 'bun:test';
import { getArmColors } from './armColors';

describe('getArmColors', () => {
  it('gives the text color to the control, wherever it is', () => {
    const colors = getArmColors([
      { isControl: false },
      { isControl: true },
      { isControl: false },
    ]);

    expect(colors[1]?.dot).toBe('bg-text');
    expect(new Set(colors.map((color) => color.dot)).size).toBe(3);
  });

  it('keeps the color of an arm when the control moves before it', () => {
    const [first] = getArmColors([{ isControl: false }, { isControl: true }]);
    const [, second] = getArmColors([
      { isControl: true },
      { isControl: false },
    ]);

    expect(first).toEqual(second);
  });
});
