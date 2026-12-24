import { beforeEach, describe, expect, it, vi } from 'bun:test';

const findPromoCode = vi.fn();
const listCoupons = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('stripe', () => ({
  default: class {
    coupons = {
      list: listCoupons,
      retrieve: async () => ({ amount_off: 1_000 }),
    };
    prices = {
      retrieve: async (id: string) => ({
        id,
        unit_amount: id === 'cheap' ? 500 : 8_000,
        currency: 'usd',
      }),
    };
  },
}));
vi.mock('@schemas/promoCode.schema', () => ({
  PromoCodeModel: { findOne: findPromoCode },
}));
vi.mock('./email.service', () => ({ sendEmail: vi.fn() }));
vi.mock('./organization.service', () => ({}));
vi.mock('./user.service', () => ({}));

const { getCouponId, getPricing } = await import('./subscription.service');

describe('promo codes at checkout', () => {
  beforeEach(() => {
    // The Stripe coupon of a promo code has the name of the code
    listCoupons
      .mockReset()
      .mockResolvedValue({ data: [{ id: 'coupon', name: 'SAVE' }] });
    findPromoCode
      .mockReset()
      .mockResolvedValue({ active: true, stripeCouponId: 'coupon' });
  });

  it('refuses a disabled or expired code without asking Stripe', async () => {
    findPromoCode.mockResolvedValueOnce({ active: false });
    expect(await getCouponId('SAVE')).toEqual({ couponId: null });

    findPromoCode.mockResolvedValueOnce({
      active: true,
      expiresAt: new Date(0),
    });
    expect(await getCouponId('SAVE')).toEqual({ couponId: null });
    expect(listCoupons).not.toHaveBeenCalled();
  });

  it('still accepts a coupon created in Stripe only', async () => {
    findPromoCode.mockResolvedValueOnce(null);
    expect(await getCouponId('SAVE')).toEqual({ couponId: 'coupon' });
  });

  it('takes a fixed discount in full off each price', async () => {
    const pricing = await getPricing(['cheap', 'expensive'], 'SAVE');

    expect(pricing.expensive?.finalTotal).toBe(7_000);
    expect(pricing.cheap?.finalTotal).toBe(0);
  });
});
