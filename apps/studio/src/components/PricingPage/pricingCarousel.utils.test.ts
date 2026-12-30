import { describe, expect, it } from 'bun:test';
import { Period, Plans } from './data.content';
import {
  clampPlanIndex,
  findPlanPricing,
  getAnnualSaving,
  getDisplayedPrice,
  getDragStep,
} from './pricingCarousel.utils';

describe('clampPlanIndex', () => {
  it('stops at both ends', () => {
    expect(clampPlanIndex(-1, 3)).toBe(0);
    expect(clampPlanIndex(1, 3)).toBe(1);
    expect(clampPlanIndex(3, 3)).toBe(2);
  });
});

describe('getDragStep', () => {
  it('ignores a short drag', () => {
    expect(getDragStep(20, 400)).toBe(0);
  });

  it('moves by one plan, against the drag', () => {
    expect(getDragStep(-60, 400)).toBe(1);
    expect(getDragStep(60, 400)).toBe(-1);
  });

  it('moves by several plans on a long drag', () => {
    expect(getDragStep(-760, 400)).toBe(2);
  });
});

describe('getDisplayedPrice', () => {
  it('shows yearly plans per month', () => {
    expect(getDisplayedPrice(12_000, Period.Yearly)).toBe(10);
  });

  it('shows the other plans in full', () => {
    expect(getDisplayedPrice(2900, Period.Monthly)).toBe(29);
    expect(getDisplayedPrice(99_900, Period.Lifetime)).toBe(999);
  });
});

const createPricing = (
  planType: 'premium' | 'one_time',
  period: 'monthly' | 'yearly' | 'one_time',
  originalTotal: number
) => ({
  originalTotal,
  discountApplied: 0,
  discountType: null,
  finalTotal: originalTotal,
  currency: 'usd',
  planType,
  period,
});

const pricings = {
  a: createPricing('premium', 'monthly', 3_900),
  b: createPricing('premium', 'yearly', 34_800),
  c: createPricing('one_time', 'one_time', 95_000),
};

describe('findPlanPricing', () => {
  it('finds a price by plan and period, whatever its Stripe ID', () => {
    expect(findPlanPricing(pricings, Plans.Premium, Period.Yearly)).toBe(
      pricings.b
    );
    expect(findPlanPricing(pricings, Plans.Lifetime, Period.Lifetime)).toBe(
      pricings.c
    );
    expect(
      findPlanPricing(pricings, Plans.Enterprise, Period.Yearly)
    ).toBeUndefined();
  });
});

describe('getAnnualSaving', () => {
  it('compares a year with twelve months', () => {
    expect(getAnnualSaving(pricings, Plans.Premium)).toBe(25);
    expect(getAnnualSaving(pricings, Plans.Enterprise)).toBe(0);
  });
});
