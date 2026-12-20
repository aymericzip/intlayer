import { describe, expect, it } from 'bun:test';
import { blogPostTable } from './blogPostTable.fixture';
import {
  countTableFilters,
  EMPTY_TABLE_FILTERS,
  filterTables,
  getTableTranslationState,
} from './tableFilters';

const taggedTable = {
  ...blogPostTable,
  name: 'product',
  options: { ...blogPostTable.options, tags: ['shop'] },
  recordCount: 0,
  storage: 'dedicated' as const,
  translatedRatioByLocale: { en: 1, fr: 1 },
};
const archivedTable = {
  ...blogPostTable,
  name: 'legacy',
  status: 'archived' as const,
  translatedRatioByLocale: { en: 1, fr: 0.5 },
};
const tables = [blogPostTable, taggedTable, archivedTable];

describe('filterTables', () => {
  it('keeps every table without filters', () => {
    expect(filterTables(tables, EMPTY_TABLE_FILTERS)).toEqual(tables);
  });

  it('keeps the tables holding one of the selected tags', () => {
    expect(
      filterTables(tables, { ...EMPTY_TABLE_FILTERS, tags: ['shop', 'blog'] })
    ).toEqual([taggedTable]);
  });

  it('combines filters of different kinds', () => {
    expect(
      filterTables(tables, {
        ...EMPTY_TABLE_FILTERS,
        statuses: ['active'],
        contents: ['withRecords'],
      })
    ).toEqual([blogPostTable]);
    expect(
      filterTables(tables, { ...EMPTY_TABLE_FILTERS, storages: ['dedicated'] })
    ).toEqual([taggedTable]);
  });

  it('filters by translation state, leaving out tables without ratios', () => {
    const withoutRatios = { ...blogPostTable, translatedRatioByLocale: {} };

    expect(getTableTranslationState(withoutRatios)).toBeUndefined();
    expect(
      filterTables([...tables, withoutRatios], {
        ...EMPTY_TABLE_FILTERS,
        translations: ['incomplete'],
      })
    ).toContain(archivedTable);
    expect(
      filterTables([withoutRatios, taggedTable], {
        ...EMPTY_TABLE_FILTERS,
        translations: ['complete'],
      })
    ).toEqual([taggedTable]);
  });
});

describe('countTableFilters', () => {
  it('counts the selected values', () => {
    expect(countTableFilters(EMPTY_TABLE_FILTERS)).toBe(0);
    expect(
      countTableFilters({
        ...EMPTY_TABLE_FILTERS,
        tags: ['shop', 'blog'],
        statuses: ['active'],
      })
    ).toBe(3);
  });
});
