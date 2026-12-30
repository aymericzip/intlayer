import { describe, expect, it } from 'bun:test';
import { getOffersOnSale, OFFERS } from './offers';

const getLifetimeKeys = (soldLicenses: number) =>
  getOffersOnSale(OFFERS, soldLicenses)
    .filter(({ plan }) => plan === 'lifetime')
    .map(({ lookupKey }) => lookupKey);

describe('getOffersOnSale', () => {
  it('moves to the next lifetime price once the licenses are sold', () => {
    expect(getLifetimeKeys(0)).toEqual(['intlayer_lifetime_1']);
    expect(getLifetimeKeys(24)).toEqual(['intlayer_lifetime_1']);
    expect(getLifetimeKeys(25)).toEqual(['intlayer_lifetime_2']);
  });

  it('stops the lifetime plan at the last license, not the others', () => {
    expect(getLifetimeKeys(50)).toEqual([]);
    expect(getOffersOnSale(OFFERS, 50)).toHaveLength(4);
  });
});
