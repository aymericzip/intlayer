import { describe, expect, it } from 'bun:test';
import { getCameraOffset } from './camera';

describe('getCameraOffset', () => {
  it('does not move an unzoomed screen', () => {
    expect(getCameraOffset(0.2, 1)).toBeCloseTo(0);
  });

  it('centers the focus point', () => {
    expect(getCameraOffset(0.5, 2)).toBeCloseTo(-50);
  });

  it('stops at the edges of the screen', () => {
    expect(getCameraOffset(0, 2)).toBeCloseTo(0);
    expect(getCameraOffset(1, 2)).toBeCloseTo(-100);
  });
});
