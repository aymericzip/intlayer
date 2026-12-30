import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { OFFERS } from '@utils/offers';
import type Stripe from 'stripe';

const listCoupons = vi.fn();
const listPrices = vi.fn();
const retrievePrice = vi.fn();
const findPromoCodes = vi.fn();
const updatePromoCode = vi.fn();
const countOrganizations = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

class StripeMock {
  coupons = { list: listCoupons };
  prices = { list: listPrices, retrieve: retrievePrice };
}

vi.mock('stripe', () => ({ default: StripeMock }));
vi.mock('@schemas/promoCode.schema', () => ({
  PromoCodeModel: { find: findPromoCodes, updateOne: updatePromoCode },
}));
vi.mock('@schemas/organization.schema', () => ({
  OrganizationModel: { countDocuments: countOrganizations },
}));

const { getCheckoutQuote, getPricing } = await import('./pricing.service');
const { clearPriceCatalog, getPlanOfPrice } =
  await import('./priceCatalog.service');
const { recordRedemption } = await import('./promotion.service');

const stripe = new StripeMock() as unknown as Stripe;

const createPromoCode = (fields: Record<string, unknown> = {}) => ({
  id: 'promo',
  code: 'SAVE',
  stripeCouponId: 'coupon',
  discountType: 'percentage',
  discountValue: 30,
  timesRedeemed: 0,
  active: true,
  ...fields,
});

const premiumYearly = { plan: 'premium', period: 'yearly' } as const;

beforeEach(() => {
  clearPriceCatalog();
  listPrices.mockReset().mockResolvedValue({
    data: OFFERS.map(({ lookupKey, amount }) => ({
      id: `price_${lookupKey}`,
      lookup_key: lookupKey,
      unit_amount: amount,
      currency: 'usd',
    })),
  });
  listCoupons.mockReset().mockResolvedValue({ data: [] });
  findPromoCodes.mockReset().mockResolvedValue([]);
  updatePromoCode.mockReset();
  countOrganizations.mockReset().mockResolvedValue(3);
});

describe('getPricing', () => {
  it('lists the offers on sale with the lifetime licenses left', async () => {
    const pricing = await getPricing();

    expect(Object.keys(pricing)).toHaveLength(5);
    expect(pricing.price_intlayer_lifetime_1).toMatchObject({
      finalTotal: 95_000,
      remainingLicenses: 22,
      nextTotal: 149_000,
      planType: 'one_time',
    });
  });

  it('applies a public promotion to its plans and periods only', async () => {
    const expiresAt = new Date(Date.now() + 60_000);
    findPromoCodes.mockResolvedValue([
      createPromoCode({
        isPublic: true,
        plans: ['premium'],
        periods: ['yearly'],
        maxRedemptions: 100,
        timesRedeemed: 4,
        expiresAt,
      }),
    ]);

    const pricing = await getPricing();

    expect(pricing.price_intlayer_premium_yearly).toMatchObject({
      originalTotal: 34_800,
      finalTotal: 24_360,
      promotion: {
        code: 'SAVE',
        isPublic: true,
        expiresAt,
        remainingRedemptions: 96,
      },
    });
    expect(pricing.price_intlayer_premium_monthly?.promotion).toBeUndefined();
    expect(pricing.price_intlayer_business_yearly?.discountApplied).toBe(0);
  });

  it('keeps the best of a typed code and a public promotion', async () => {
    findPromoCodes.mockResolvedValue([
      createPromoCode({ isPublic: true, discountValue: 10 }),
      createPromoCode({
        code: 'TWENTY',
        discountType: 'amount',
        discountValue: 20,
      }),
    ]);

    const pricing = await getPricing('twenty');

    // $20 beats 10% of $39, not 10% of $348
    expect(pricing.price_intlayer_premium_monthly?.finalTotal).toBe(1_900);
    expect(pricing.price_intlayer_premium_yearly?.finalTotal).toBe(31_320);
  });
});

describe('getCheckoutQuote', () => {
  it('charges what the pricing page shows', async () => {
    findPromoCodes.mockResolvedValue([createPromoCode({ isPublic: true })]);

    const pricing = await getPricing();
    const quote = await getCheckoutQuote(stripe, premiumYearly);

    expect(quote.finalAmount).toBe(
      pricing.price_intlayer_premium_yearly!.finalTotal
    );
    expect(quote.appliedPromotion?.promotion.couponId).toBe('coupon');
  });

  it.each([
    ['disabled', { active: false }],
    ['over', { expiresAt: new Date(0) }],
    ['not started', { startsAt: new Date(Date.now() + 60_000) }],
    ['used up', { maxRedemptions: 5, timesRedeemed: 5 }],
  ])('refuses a code that is %s without asking Stripe', async (_, fields) => {
    findPromoCodes.mockResolvedValue([createPromoCode(fields)]);

    const quote = await getCheckoutQuote(stripe, premiumYearly, 'SAVE');

    expect(quote.finalAmount).toBe(34_800);
    expect(listCoupons).not.toHaveBeenCalled();
  });

  it('still accepts a coupon created in Stripe only', async () => {
    listCoupons.mockResolvedValue({
      data: [{ id: 'stripe', name: 'OLD', valid: true, percent_off: 50 }],
    });

    const quote = await getCheckoutQuote(stripe, premiumYearly, 'OLD');

    expect(quote.finalAmount).toBe(17_400);
  });

  it('refuses the lifetime plan once every license is sold', async () => {
    countOrganizations.mockResolvedValue(50);

    await expect(
      getCheckoutQuote(stripe, { plan: 'lifetime', period: 'lifetime' })
    ).rejects.toMatchObject({ errorKey: 'OFFER_NOT_AVAILABLE' });
  });
});

describe('getPlanOfPrice', () => {
  it('keeps the plan of a replaced price', async () => {
    retrievePrice.mockResolvedValue({
      lookup_key: null,
      metadata: { plan: 'enterprise', period: 'yearly' },
    });

    expect(await getPlanOfPrice(stripe, 'price_old')).toEqual({
      type: 'ENTERPRISE',
      period: 'YEARLY',
    });
  });

  it('gives the free plan for an unknown price', async () => {
    retrievePrice.mockResolvedValue({ lookup_key: null, metadata: {} });

    expect((await getPlanOfPrice(stripe, 'price_other')).type).toBe('FREE');
  });
});

describe('recordRedemption', () => {
  it('ignores a payment already counted', async () => {
    await recordRedemption('promo', 'payment');

    expect(updatePromoCode.mock.calls[0]?.[0]).toEqual({
      _id: 'promo',
      redeemedPaymentIds: { $ne: 'payment' },
    });
  });
});
