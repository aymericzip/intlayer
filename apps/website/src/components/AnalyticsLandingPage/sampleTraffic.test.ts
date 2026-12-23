import { describe, expect, it } from 'bun:test';
import { apportion } from './apportion';
import { getChartPaths, resample } from './chartPath';
import { getAudienceBoard } from './sampleAudience';
import { getGoalRate, getGoalRateHistory } from './sampleGoals';
import {
  getTrafficSeries,
  TRAFFIC_RANGE_DEFINITIONS,
  TRAFFIC_RANGES,
} from './sampleTraffic';

const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0);

describe('traffic series', () => {
  it('has one whole number per bucket', () => {
    for (const range of TRAFFIC_RANGES) {
      const series = getTrafficSeries(range);
      expect(series).toHaveLength(TRAFFIC_RANGE_DEFINITIONS[range].bucketCount);
      expect(
        series.every((views) => Number.isInteger(views) && views > 0)
      ).toBe(true);
    }
  });

  it('agrees from one range to the next, and with the board', () => {
    const month = getTrafficSeries('30d');
    expect(sum(month)).toBe(getAudienceBoard({}).views);
    expect(getTrafficSeries('7d')).toEqual(month.slice(-7));
    expect(sum(getTrafficSeries('24h'))).toBe(month.at(-1) ?? 0);
    expect(sum(getTrafficSeries('1h'))).toBe(
      getTrafficSeries('24h').at(-1) ?? 0
    );
    expect(getTrafficSeries('1y').at(-1)).toBe(sum(getTrafficSeries('7d')));
    expect(getTrafficSeries('3y').at(-1)).toBe(sum(month));
  });
});

describe('chart helpers', () => {
  it('splits a total without losing a unit', () => {
    expect(apportion(10, [1, 1, 1])).toEqual([4, 3, 3]);
    expect(apportion(5, [0, 0])).toEqual([0, 0]);
  });

  it('keeps the ends when it resamples', () => {
    expect(resample([0, 10], 3)).toEqual([0, 5, 10]);
    expect(resample([4, 8, 2], 1)).toEqual([4]);
    expect(resample([], 2)).toEqual([0, 0]);
  });

  it('goes through its points and closes the area on the baseline', () => {
    const { line, area } = getChartPaths([0, 1], { width: 100, height: 50 });
    expect(line.startsWith('M0,50')).toBe(true);
    expect(line.endsWith('100,0')).toBe(true);
    expect(area.endsWith('L100,50 L0,50 Z')).toBe(true);
  });

  it('ends the experiment on the final rate', () => {
    expect(getGoalRateHistory('signup', 'default').at(-1)).toBeCloseTo(
      getGoalRate('signup', 'default')
    );
  });
});
