import { describe, expect, it } from 'bun:test';
import {
  RESULT_SCOPES,
  SAMPLE_RESULTS,
  SAMPLE_WINNER_VARIANT,
} from './sampleResults';

const localeScopes = RESULT_SCOPES.filter((scope) => scope !== 'all');

describe('SAMPLE_RESULTS', () => {
  it('adds the locale rows up to the all-locales rows', () => {
    for (const total of SAMPLE_RESULTS.all) {
      const localeRows = localeScopes.map((scope) =>
        SAMPLE_RESULTS[scope].find((row) => row.variant === total.variant)
      );

      expect(
        localeRows.reduce((sum, row) => sum + (row?.visitors ?? 0), 0)
      ).toBe(total.visitors);
      expect(
        localeRows.reduce((sum, row) => sum + (row?.conversions ?? 0), 0)
      ).toBe(total.conversions);
    }
  });

  it('makes the winner the best converting variant of every scope', () => {
    for (const scope of RESULT_SCOPES) {
      const [bestRow] = [...SAMPLE_RESULTS[scope]].sort(
        (first, second) =>
          second.conversions / second.visitors -
          first.conversions / first.visitors
      );

      expect(bestRow.variant).toBe(SAMPLE_WINNER_VARIANT);
    }
  });
});
