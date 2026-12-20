import { describe, expect, it } from 'bun:test';
import type { FlagAPI } from '@intlayer/backend-contract/flag';
import {
  countFlagFilters,
  EMPTY_FLAG_FILTERS,
  filterFlags,
  isModifiedFlag,
  sortFlags,
} from './flagFilters';

/** A flag with the fields the list reads. */
const createFlag = (fields: Partial<FlagAPI> & Pick<FlagAPI, 'key'>) =>
  ({
    type: 'boolean',
    value: false,
    defaultValue: false,
    isDeclared: true,
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...fields,
  }) as FlagAPI;

const checkout = createFlag({
  key: 'new-checkout',
  description: 'Checkout in one page',
  value: true,
  updatedAt: '2026-12-10T00:00:00.000Z',
});
const layout = createFlag({
  key: 'pricing-layout',
  type: 'string',
  values: ['grid', 'list'],
  value: 'grid',
  defaultValue: 'grid',
  updatedAt: '2026-12-05T00:00:00.000Z',
});
const beta = createFlag({ key: 'beta-banner' });

describe('isModifiedFlag', () => {
  it('compares the value with the default', () => {
    expect(isModifiedFlag(checkout)).toBe(true);
    expect(isModifiedFlag(layout)).toBe(false);
  });
});

describe('filterFlags', () => {
  const flags = [checkout, layout, beta];

  it('searches the key, the description and the value', () => {
    expect(filterFlags(flags, 'pricing', EMPTY_FLAG_FILTERS)).toEqual([layout]);
    expect(filterFlags(flags, ' ONE PAGE ', EMPTY_FLAG_FILTERS)).toEqual([
      checkout,
    ]);
    expect(filterFlags(flags, 'grid', EMPTY_FLAG_FILTERS)).toEqual([layout]);
  });

  it('keeps every flag without search nor filter', () => {
    expect(filterFlags(flags, '', EMPTY_FLAG_FILTERS)).toEqual(flags);
  });

  it('filters by type and by value state', () => {
    expect(
      filterFlags(flags, '', { types: ['string'], valueStates: [] })
    ).toEqual([layout]);
    expect(
      filterFlags(flags, '', { types: [], valueStates: ['modified'] })
    ).toEqual([checkout]);
    expect(
      filterFlags(flags, '', { types: ['boolean'], valueStates: ['default'] })
    ).toEqual([beta]);
  });
});

describe('sortFlags', () => {
  it('sorts by key or by last update, in both directions', () => {
    const flags = [checkout, layout, beta];

    expect(
      sortFlags(flags, { sortBy: 'key', sortOrder: 'asc' }).map(
        (flag) => flag.key
      )
    ).toEqual(['beta-banner', 'new-checkout', 'pricing-layout']);
    expect(
      sortFlags(flags, { sortBy: 'lastUpdate', sortOrder: 'desc' }).map(
        (flag) => flag.key
      )
    ).toEqual(['new-checkout', 'pricing-layout', 'beta-banner']);
    // The input keeps its order
    expect(flags[0]).toBe(checkout);
  });
});

describe('countFlagFilters', () => {
  it('counts the applied values', () => {
    expect(countFlagFilters(EMPTY_FLAG_FILTERS)).toBe(0);
    expect(
      countFlagFilters({ types: ['boolean'], valueStates: ['modified'] })
    ).toBe(2);
  });
});
