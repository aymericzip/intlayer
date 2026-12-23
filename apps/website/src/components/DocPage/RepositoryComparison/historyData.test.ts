import { describe, expect, it } from 'bun:test';
import type { NamedSeries } from '~/utils/monthlySeries';
import {
  buildChartData,
  getLinePath,
  getMonthTicks,
  getPresetRange,
  getTemporalCoverage,
  getValueDomain,
  getValueTicks,
  getViewTransform,
  getYearlyValues,
  moveRangeEdge,
  readLine,
  shiftRange,
  sortByReading,
} from './historyData';

const HISTORIES: NamedSeries[] = [
  { name: 'old', series: { firstMonth: '2025-11', values: [1, 3, 6, 10] } },
  { name: 'young', series: { firstMonth: '2026-01', values: [5, 50] } },
  { name: 'missing', series: null },
];

describe('buildChartData', () => {
  it('places the histories on one calendar', () => {
    const { length, lines } = buildChartData(HISTORIES);

    expect(length).toBe(4);
    expect(lines).toEqual([
      { name: 'old', values: [1, 3, 6, 10] },
      { name: 'young', values: [null, null, 5, 50] },
      { name: 'missing', values: [] },
    ]);
  });

  it('aligns the starts and charts what each month added', () => {
    const { firstMonthIndex, lines } = buildChartData(HISTORIES, {
      isAligned: true,
      isPerMonth: true,
    });

    expect(firstMonthIndex).toBeNull();
    expect(lines[0].values).toEqual([1, 2, 3, 4]);
    expect(lines[1].values).toEqual([5, 45]);
  });

  it('stays empty without any history', () => {
    expect(buildChartData([{ name: 'missing', series: null }]).length).toBe(0);
  });
});

describe('ranges', () => {
  it('takes the last months, or everything', () => {
    expect(getPresetRange(100, 12)).toEqual({ start: 87, end: 99 });
    expect(getPresetRange(10, 12)).toEqual({ start: 0, end: 9 });
    expect(getPresetRange(100, null)).toEqual({ start: 0, end: 99 });
  });

  it('keeps six months between the handles', () => {
    const range = { start: 20, end: 40 };

    expect(moveRangeEdge(range, 'start', 39, 100).start).toBe(34);
    expect(moveRangeEdge(range, 'end', 10, 100).end).toBe(26);
    expect(moveRangeEdge(range, 'end', 500, 100).end).toBe(99);
  });

  it('slides the range without shrinking it at the edges', () => {
    const range = { start: 20, end: 40 };

    expect(shiftRange(range, -30, 100)).toEqual({ start: 0, end: 20 });
    expect(shiftRange(range, 90, 100)).toEqual({ start: 79, end: 99 });
  });
});

describe('vertical axis', () => {
  const { lines } = buildChartData(HISTORIES);

  it('fits the visible months only', () => {
    expect(getValueDomain(lines, { start: 0, end: 1 }, false).maximum).toBe(
      3 * 1.06
    );
    expect(getValueDomain(lines, { start: 0, end: 3 }, true).minimum).toBe(0);
  });

  it('marks round values', () => {
    expect(getValueTicks({ minimum: 0, maximum: 106 }, false)).toEqual([
      0, 50, 100,
    ]);
    expect(getValueTicks({ minimum: 2, maximum: 4.5 }, true)).toEqual([
      100, 1000, 10_000,
    ]);
  });
});

describe('getMonthTicks', () => {
  it('marks Januaries on a calendar, birthdays when aligned', () => {
    const january = 2020 * 12;

    expect(getMonthTicks({ start: 0, end: 36 }, january - 2)).toEqual({
      step: 12,
      positions: [2, 14, 26],
    });
    expect(getMonthTicks({ start: 0, end: 36 }, null).positions).toEqual([
      0, 12, 24, 36,
    ]);
  });
});

describe('drawing', () => {
  it('starts the path at the first value', () => {
    expect(
      getLinePath({ name: 'young', values: [null, null, 10, 100] }, true)
    ).toBe('M2 1L3 2');
  });

  it('maps the range and domain onto the view box', () => {
    expect(
      getViewTransform({ start: 10, end: 20 }, { minimum: 0, maximum: 50 })
    ).toBe('translate(-100px, 100px) scale(10, -2)');
  });
});

describe('readLine', () => {
  it('keeps the last total of a line that has ended', () => {
    const line = { name: 'young', values: [5, 50] };

    expect(readLine(line, 4, { keepsLastValue: true })).toEqual({
      value: 50,
      isPast: true,
    });
    expect(readLine(line, 4, { keepsLastValue: false }).value).toBeNull();
    expect(readLine(line, 0, { keepsLastValue: true }).value).toBe(5);
  });
});

describe('sortByReading', () => {
  it('ranks by value and sends the hidden lines last', () => {
    const entries = [
      { name: 'none', value: null, isPast: false, isVisible: true },
      { name: 'hidden', value: 99, isPast: false, isVisible: false },
      { name: 'low', value: 1, isPast: false, isVisible: true },
      { name: 'high', value: 9, isPast: false, isVisible: true },
    ];

    expect(sortByReading(entries).map(({ name }) => name)).toEqual([
      'high',
      'low',
      'none',
      'hidden',
    ]);
  });
});

describe('getYearlyValues', () => {
  it('sums the months, or keeps the last total', () => {
    const monthly = getYearlyValues(HISTORIES, false);
    const cumulative = getYearlyValues(HISTORIES, true);

    expect(monthly.years).toEqual([2025, 2026]);
    expect([...monthly.rows[0].valueByYear.values()]).toEqual([4, 16]);
    expect([...cumulative.rows[0].valueByYear.values()]).toEqual([3, 10]);
    expect(monthly.rows[2].valueByYear.size).toBe(0);
  });
});

describe('getTemporalCoverage', () => {
  it('spans every history', () => {
    expect(getTemporalCoverage(HISTORIES)).toBe('2025-11/2026-02');
    expect(getTemporalCoverage([])).toBeUndefined();
  });
});
