import { describe, expect, it, vi } from 'bun:test';
import {
  getPromoCodeQuery,
  isPromoCodeUsable,
  toSmallestCurrencyUnit,
} from './promoCode.service';

vi.mock('@schemas/promoCode.schema', () => ({ PromoCodeModel: {} }));
vi.mock('stripe', () => ({ default: class {} }));

describe('getPromoCodeQuery', () => {
  it('matches every promo code without filters', () => {
    expect(getPromoCodeQuery({})).toEqual({});
  });

  it('searches a part of the code, in any case and literally', () => {
    const { code } = getPromoCodeQuery({ search: 'save.' }) as {
      code: { $regex: string; $options: string };
    };
    const pattern = new RegExp(code.$regex, code.$options);

    expect(pattern.test('BIGSAVE.20')).toBe(true);
    expect(pattern.test('SAVE20')).toBe(false);
  });

  it('keeps the affiliate filter next to the search', () => {
    const query = getPromoCodeQuery({ affiliateId: 'a1', search: 'save' });

    expect(query).toHaveProperty('affiliateId', 'a1');
    expect(query).toHaveProperty('code');
  });
});

describe('isPromoCodeUsable', () => {
  const now = new Date('2026-06-15');

  it('refuses a disabled or expired code', () => {
    expect(isPromoCodeUsable({ active: false }, now)).toBe(false);
    expect(
      isPromoCodeUsable(
        { active: true, expiresAt: new Date('2026-06-14') },
        now
      )
    ).toBe(false);
  });

  it('accepts an enabled code without expiration or not expired yet', () => {
    expect(isPromoCodeUsable({ active: true }, now)).toBe(true);
    expect(
      isPromoCodeUsable(
        { active: true, expiresAt: new Date('2026-06-16') },
        now
      )
    ).toBe(true);
  });
});

describe('toSmallestCurrencyUnit', () => {
  it('follows the decimals of the currency', () => {
    expect(toSmallestCurrencyUnit(10, 'usd')).toBe(1000);
    expect(toSmallestCurrencyUnit(19.99, 'eur')).toBe(1999);
    expect(toSmallestCurrencyUnit(500, 'jpy')).toBe(500);
  });
});
