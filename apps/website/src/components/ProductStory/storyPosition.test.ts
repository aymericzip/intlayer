import { describe, expect, it } from 'bun:test';
import {
  getPartIndex,
  getPartProgress,
  getStepStart,
  getStoryPosition,
} from './storyPosition';

describe('getStoryPosition', () => {
  const centers = [100, 200, 400];

  it('clamps before the first and after the last step', () => {
    expect(getStoryPosition(centers, 0)).toBe(0);
    expect(getStoryPosition(centers, 900)).toBe(2);
    expect(getStoryPosition([], 50)).toBe(0);
  });

  it('rests around each step and moves between them', () => {
    expect(getStoryPosition(centers, 110)).toBe(0);
    expect(getStoryPosition(centers, 150)).toBeCloseTo(0.5);
    expect(getStoryPosition(centers, 190)).toBe(1);
    expect(getStoryPosition(centers, 300)).toBeCloseTo(1.5);
  });
});

describe('getStepStart', () => {
  it('starts where the story already rounds to the step', () => {
    expect(getStepStart(0)).toBe(0);
    expect(Math.round(getStepStart(3))).toBe(3);
  });
});

describe('getPartIndex', () => {
  const partHeights = [110, 80];

  it('gives each part its own share of the scroll', () => {
    expect(getPartIndex(0, partHeights)).toBe(0);
    expect(getPartIndex(109 / 190, partHeights)).toBe(0);
    expect(getPartIndex(111 / 190, partHeights)).toBe(1);
  });

  it('stays on the first and last parts outside the step', () => {
    expect(getPartIndex(-1, partHeights)).toBe(0);
    expect(getPartIndex(1, partHeights)).toBe(1);
  });

  it('finds the part a click scrolls to', () => {
    for (const partIndex of partHeights.keys()) {
      const progress = getPartProgress(partIndex, partHeights);
      expect(getPartIndex(progress, partHeights)).toBe(partIndex);
    }
  });
});
