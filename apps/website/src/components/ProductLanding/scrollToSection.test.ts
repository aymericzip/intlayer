import { describe, expect, it } from 'bun:test';
import { getScrollDuration } from './scrollToSection';

describe('getScrollDuration', () => {
  it('lasts longer from further away, up to a limit, in both directions', () => {
    expect(getScrollDuration(0)).toBe(0.7);
    expect(getScrollDuration(-1000)).toBe(getScrollDuration(1000));
    expect(getScrollDuration(50_000)).toBe(1.6);
  });
});
