import { describe, expect, it } from 'bun:test';
import { getStageIndex } from './stageIndex';

describe('getStageIndex', () => {
  it('splits the progress evenly and stays within bounds', () => {
    expect(getStageIndex(0, 6)).toBe(0);
    expect(getStageIndex(0.5, 6)).toBe(3);
    expect(getStageIndex(1, 6)).toBe(5);
    expect(getStageIndex(-0.2, 6)).toBe(0);
  });
});
