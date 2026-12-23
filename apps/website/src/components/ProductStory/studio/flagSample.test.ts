import { describe, expect, it } from 'bun:test';
import { getFlagValue, isShopFlag } from './flagSample';

describe('flagSample', () => {
  it('reads the changed value first, even when it is off', () => {
    expect(getFlagValue('express-delivery', {})).toBe(true);
    expect(
      getFlagValue('express-delivery', { 'express-delivery': false })
    ).toBe(false);
  });

  it('tells which flags change the shop', () => {
    expect(isShopFlag('gift-cards')).toBe(true);
    expect(isShopFlag('search-engine')).toBe(false);
  });
});
