import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { toMonthIndex } from '../src/utils/monthlySeries.ts';
import {
  interpolateStarHistory,
  parseStarHistorySvg,
  pathEndPoints,
} from './starHistoryChart.ts';

const now = new Date('2026-12-23T12:00:00Z');
const fixture = readFileSync(
  new URL('./__fixtures__/star-history-intlayer.svg', import.meta.url),
  'utf8'
);

describe('pathEndPoints', () => {
  it('follows relative curves, arcs and compact numbers', () => {
    expect(
      pathEndPoints('M0 10c1 1 2 2 3-4.5.5.5 1 1 2 2a5 5 0 0 0 1 1H10V2')
    ).toEqual([
      [0, 10],
      [3, 5.5],
      [5, 7.5],
      [6, 8.5],
      [10, 8.5],
      [10, 2],
    ]);
  });

  it('reads arc flags written without separators', () => {
    expect(pathEndPoints('M0 0a5 5 0 0141 2')).toEqual([
      [0, 0],
      [41, 2],
    ]);
  });
});

describe('parseStarHistorySvg', () => {
  it('reads the samples of a star-history.com chart back', () => {
    const points = parseStarHistorySvg(fixture, now);
    expect(points).not.toBeNull();
    // Ends on the total of the day: 879 stars
    expect(points?.at(-1)).toEqual(['2026-12-23', 879]);
    expect(points?.[0][0].startsWith('2024-07')).toBe(true);
    const days = points?.map(([day]) => day) ?? [];
    expect([...days].sort()).toEqual(days);
    const counts = points?.map(([, count]) => count) ?? [];
    expect(
      counts.every((count, index) => index === 0 || count >= counts[index - 1])
    ).toBe(true);
  });

  it('gives up on something else than a chart', () => {
    expect(
      parseStarHistorySvg('<svg><text>Error</text></svg>', now)
    ).toBeNull();
  });
});

describe('interpolateStarHistory', () => {
  it('reads each month end between the samples', () => {
    expect(
      interpolateStarHistory(
        [
          ['2026-01-11', 0],
          ['2026-03-01', 98],
          ['2026-05-20', 98],
        ],
        toMonthIndex('2026-04')
      )
    ).toEqual({ firstMonth: '2026-01', values: [42, 98, 98, 98] });
  });

  it('has nothing to read without a sample', () => {
    expect(interpolateStarHistory([], toMonthIndex('2026-04'))).toBeNull();
  });
});
