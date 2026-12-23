import { describe, expect, it } from 'bun:test';
import {
  getConversionRate,
  getLift,
  getTotalResult,
  RESULT_LOCALES,
  RESULTS_BY_LOCALE,
} from './experimentSample';

describe('experimentSample', () => {
  it('adds up the languages', () => {
    expect(getTotalResult('default')).toEqual({
      exposed: 12480,
      conversions: 524,
    });
  });

  it('returns no rate and no lift without visitors', () => {
    const empty = { exposed: 0, conversions: 0 };

    expect(getConversionRate(empty)).toBe(0);
    expect(getLift({ exposed: 10, conversions: 1 }, empty)).toBe(0);
  });

  it('compares an arm with the control', () => {
    expect(
      getLift(
        { exposed: 100, conversions: 10 },
        { exposed: 100, conversions: 8 }
      )
    ).toBeCloseTo(0.25);
  });

  it('makes the variant win overall, but not in Japanese', () => {
    const winningLocales = RESULT_LOCALES.filter((locale) => {
      const { black_friday, default: control } = RESULTS_BY_LOCALE[locale];

      return getLift(black_friday, control) > 0;
    });

    expect(winningLocales).toEqual(['en', 'fr']);
    expect(
      getLift(getTotalResult('black_friday'), getTotalResult('default'))
    ).toBeGreaterThan(0);
  });
});
