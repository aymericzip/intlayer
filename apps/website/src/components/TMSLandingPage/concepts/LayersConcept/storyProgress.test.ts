import { describe, expect, it } from 'bun:test';
import { getLayerPosition } from './storyProgress';

describe('getLayerPosition', () => {
  it('starts the front layer first and ends every layer on the step', () => {
    expect(getLayerPosition(0.4, 0, 6)).toBeGreaterThan(
      getLayerPosition(0.4, 5, 6)
    );
    expect(getLayerPosition(1, 5, 6)).toBe(1);
    expect(getLayerPosition(0, 0, 6)).toBe(0);
  });
});
