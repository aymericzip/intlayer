import { describe, expect, it } from 'bun:test';
import { Period } from './data.content';
import {
  clampPlanIndex,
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
