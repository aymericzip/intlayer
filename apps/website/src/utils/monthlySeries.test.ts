import { describe, expect, it } from 'bun:test';
import {
  appendMonths,
  countByMonthEnd,
  createMonthlySeries,
  getLastCompleteMonthIndex,
  getLastMonthIndex,
  pickSeries,
  splitCommaList,
  toMonth,
  toMonthIndex,
} from './monthlySeries';

describe('month indexes', () => {
  it('converts both ways, across years', () => {
    expect(toMonth(toMonthIndex('2026-12-23') + 1)).toBe('2027-01');
    expect(toMonth(toMonthIndex('2026-01') - 1)).toBe('2025-12');
  });

  it('waits two days for npm to count the end of a month', () => {
    expect(toMonth(getLastCompleteMonthIndex(Date.UTC(2026, 11, 2, 12)))).toBe(
      '2026-10'
    );
    expect(toMonth(getLastCompleteMonthIndex(Date.UTC(2026, 11, 3, 12)))).toBe(
      '2026-11'
    );
  });
});

describe('createMonthlySeries', () => {
  it('drops the months before the first value and keeps later zeros', () => {
    expect(createMonthlySeries(toMonthIndex('2025-11'), [0, 0, 4, 0])).toEqual({
      firstMonth: '2026-01',
      values: [4, 0],
    });
    expect(createMonthlySeries(toMonthIndex('2025-11'), [0, 0])).toBeNull();
  });
});

describe('appendMonths', () => {
  it('extends the series without moving its start', () => {
    const series = appendMonths({ firstMonth: '2026-01', values: [4] }, [5, 6]);

    expect(series).toEqual({ firstMonth: '2026-01', values: [4, 5, 6] });
    expect(toMonth(getLastMonthIndex(series))).toBe('2026-03');
  });
});

describe('countByMonthEnd', () => {
  it('accumulates the dates, quiet months included, and ignores later ones', () => {
    expect(
      countByMonthEnd(
        ['2026-04-02', '2026-01-31', '2026-01-01', '2026-03-05'],
        toMonthIndex('2026-03')
      )
    ).toEqual({ firstMonth: '2026-01', values: [2, 2, 3] });
    expect(countByMonthEnd(['2026-04-02'], toMonthIndex('2026-03'))).toBeNull();
  });
});

describe('pickSeries', () => {
  it('keeps the requested order and flags what the snapshot lacks', () => {
    const series = { firstMonth: '2026-01', values: [1] };

    expect(
      pickSeries({ intlayer: series }, ['constructor', 'intlayer'])
    ).toEqual([
      { name: 'constructor', series: null },
      { name: 'intlayer', series },
    ]);
  });
});

describe('splitCommaList', () => {
  it('trims the items and drops the empty ones', () => {
    expect(splitCommaList(' intlayer, next-intl ,,')).toEqual([
      'intlayer',
      'next-intl',
    ]);
    expect(splitCommaList(undefined)).toEqual([]);
  });
});
