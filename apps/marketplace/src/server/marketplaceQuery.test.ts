import { describe, expect, it } from 'bun:test';
import { getPagination } from './http';
import { getMarketplaceQuery } from './marketplaceQuery';

describe('getMarketplaceQuery', () => {
  it('reads the filters, keeping the known categories only', () => {
    const query = getMarketplaceQuery(
      new URLSearchParams(
        'fromLocale=en&toLocale=fr&minRating=4&categories=seo&categories=unknown&maxPricePerHour=9000'
      )
    );

    expect(query).toEqual({
      fromLocale: 'en',
      toLocale: 'fr',
      minRating: 4,
      categories: ['seo'],
      minPricePerHour: undefined,
      maxPricePerHour: 9_000,
    });
  });

  it('ignores numbers that do not parse', () => {
    expect(
      getMarketplaceQuery(new URLSearchParams('minRating=abc')).minRating
    ).toBeUndefined();
  });
});

describe('getPagination', () => {
  it('defaults and bounds the page and page size', () => {
    expect(getPagination(new URLSearchParams())).toEqual({
      page: 1,
      pageSize: 20,
    });
    expect(
      getPagination(new URLSearchParams('page=0&pageSize=100000'))
    ).toEqual({ page: 1, pageSize: 100 });
  });
});
