import { describe, expect, it } from 'bun:test';
import {
  AUDIENCE_GROUPS,
  type AudienceBoard,
  type BoardFilters,
  getAudienceBoard,
  getCountryLanguageRanking,
  getLanguageCoverage,
  SITE_LOCALES,
  SITE_PAGES,
  toggleFilter,
} from './sampleAudience';

const sum = (rows: AudienceBoard['countries']): number =>
  rows.reduce((total, { value }) => total + value, 0);

const optional = <Value>(values: readonly Value[]) => [undefined, ...values];

const ALL_FILTERS: BoardFilters[] = optional(['US', 'CA', 'CH', 'JP']).flatMap(
  (country) =>
    optional(SITE_LOCALES).flatMap((locale) =>
      optional(SITE_PAGES).map((page) => ({ country, locale, page }))
    )
);

describe('audience board', () => {
  it('gives the same totals on every tile, whatever the filters', () => {
    for (const filters of ALL_FILTERS) {
      const board = getAudienceBoard(filters);
      const pick = (rows: AudienceBoard['countries'], key?: string) =>
        key ? (rows.find((row) => row.key === key)?.value ?? 0) : sum(rows);

      expect(pick(board.countries, filters.country)).toBe(board.visitors);
      expect(pick(board.locales, filters.locale)).toBe(board.visitors);
      expect(pick(board.pages, filters.page)).toBe(board.views);
      expect(board.days.reduce((total, views) => total + views, 0)).toBe(
        board.views
      );
    }
  });

  it('never counts more visitors than the audience', () => {
    const total = AUDIENCE_GROUPS.reduce(
      (visitors, group) => visitors + group.visitors,
      0
    );
    expect(getAudienceBoard({}).visitors).toBe(total);
    expect(getAudienceBoard({ page: '/' }).visitors).toBeLessThan(total);
  });

  it('is empty for a combination without visitors', () => {
    const board = getAudienceBoard({ country: 'JP', locale: 'fr' });
    expect(board.visitors).toBe(0);
    expect(board.pages).toEqual([]);
  });

  it('toggles a filter and keeps the others', () => {
    const filters = toggleFilter({ locale: 'fr' }, 'country', 'CA');
    expect(filters).toEqual({ locale: 'fr', country: 'CA' });
    expect(toggleFilter(filters, 'country', 'CA').country).toBeUndefined();
  });
});

describe('language coverage', () => {
  it('places every visitor under one language', () => {
    expect(sum(getCountryLanguageRanking())).toBe(
      getAudienceBoard({}).visitors
    );
  });

  it('grows with each language offered, up to everyone', () => {
    const languages = getCountryLanguageRanking().map(({ key }) => key);
    expect(getLanguageCoverage([])).toBe(0);
    expect(getLanguageCoverage(['en', 'es'])).toBeGreaterThan(
      getLanguageCoverage(['en'])
    );
    expect(getLanguageCoverage(languages)).toBe(1);
  });
});
