import type { GetPricingResult } from '@intlayer/backend-contract/stripe';
import { Period, Plans } from './data.content';

/** Index of a plan, kept between the first and the last one. */
export const clampPlanIndex = (index: number, count: number): number =>
  Math.min(Math.max(index, 0), count - 1);

/** Horizontal distance from which a drag changes the plan, in pixels. */
const MIN_DRAG_DISTANCE = 40;

/**
 * Number of plans to move by once the cards are released, negative for the
 * previous ones: at least one past the minimal distance, more on a long drag.
 */
export const getDragStep = (distance: number, cardWidth: number): number => {
  if (Math.abs(distance) < MIN_DRAG_DISTANCE) return 0;

  const cardCount = cardWidth > 0 ? Math.abs(distance) / cardWidth : 0;

  return -Math.sign(distance) * Math.max(1, Math.round(cardCount));
};

/** Price to display from an amount in cents, per month for yearly plans. */
export const getDisplayedPrice = (amount: number, period: Period): number =>
  period === Period.Yearly ? amount / 12 / 100 : amount / 100;

export type PlanPricing = NonNullable<GetPricingResult['data']>[string];

/** Price of a plan for a period, `undefined` when it is not on sale. */
export const findPlanPricing = (
  pricings: GetPricingResult['data'] | undefined,
  plan: Plans,
  period: Period
): PlanPricing | undefined => {
  const isLifetime = period === Period.Lifetime;

  return Object.values(pricings ?? {}).find(
    (pricing) =>
      pricing.planType === (plan === Plans.Lifetime ? 'one_time' : plan) &&
      pricing.period === (isLifetime ? 'one_time' : period)
  );
};

/** Percentage saved over a year by paying it at once, before promotions. */
export const getAnnualSaving = (
  pricings: GetPricingResult['data'] | undefined,
  plan: Plans
): number => {
  const monthly = findPlanPricing(pricings, plan, Period.Monthly);
  const yearly = findPlanPricing(pricings, plan, Period.Yearly);

  if (!monthly || !yearly) return 0;

  return Math.max(
    0,
    Math.floor((1 - yearly.originalTotal / (monthly.originalTotal * 12)) * 100)
  );
};
