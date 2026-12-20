import { describe, expect, it, vi } from 'bun:test';
import { getPromoCodeQuery } from './promoCode.service';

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
