import type { OfferPeriod, OfferPlan } from '@intlayer/backend-contract/stripe';
import type { Plan } from '@/types/plan.types';

/** A price on sale, found in Stripe by its lookup key. */
export type Offer = {
  plan: OfferPlan;
  period: OfferPeriod;
  /** Stable name of the price: moved to the new price when it changes. */
  lookupKey: string;
  /** Amount in cents, applied by `scripts/sync-stripe-prices.ts`. */
  amount: number;
  /** Licenses sold, all lifetime prices included, once this price is over. */
  soldUpTo?: number;
};

export const OFFER_CURRENCY = 'usd';

/**
 * Prices of Intlayer Cloud. Stripe holds the amounts charged: after a change
 * here, run `bun run stripe:sync-prices`. The lifetime prices follow each
 * other, from the cheapest one, until their licenses are sold.
 */
export const OFFERS: readonly Offer[] = [
  {
    plan: 'premium',
    period: 'yearly',
    lookupKey: 'intlayer_premium_yearly',
    amount: 34_800,
  },
  {
    plan: 'premium',
    period: 'monthly',
    lookupKey: 'intlayer_premium_monthly',
    amount: 3_900,
  },
  {
    plan: 'enterprise',
    period: 'yearly',
    lookupKey: 'intlayer_business_yearly',
    amount: 118_800,
  },
  {
    plan: 'enterprise',
    period: 'monthly',
    lookupKey: 'intlayer_business_monthly',
    amount: 12_900,
  },
  {
    plan: 'lifetime',
    period: 'lifetime',
    lookupKey: 'intlayer_lifetime_1',
    amount: 95_000,
    soldUpTo: 25,
  },
  {
    plan: 'lifetime',
    period: 'lifetime',
    lookupKey: 'intlayer_lifetime_2',
    amount: 149_000,
    soldUpTo: 50,
  },
];

const PLAN_TYPES = {
  premium: 'PREMIUM',
  enterprise: 'ENTERPRISE',
  lifetime: 'LIFETIME',
} as const satisfies Record<OfferPlan, Plan['type']>;

const PLAN_PERIODS = {
  monthly: 'MONTHLY',
  yearly: 'YEARLY',
  lifetime: 'LIFETIME',
} as const satisfies Record<OfferPeriod, Plan['period']>;

/** Plan stored on the organization for an offer. */
export const getPlanOfOffer = ({
  plan,
  period,
}: Pick<Offer, 'plan' | 'period'>): Required<
  Pick<Plan, 'type' | 'period'>
> => ({ type: PLAN_TYPES[plan], period: PLAN_PERIODS[period] });

/** Offers whose licenses are not all sold, given the ones already sold. */
export const getOffersOnSale = <Candidate extends Pick<Offer, 'soldUpTo'>>(
  offers: readonly Candidate[],
  soldLicenses: number
): Candidate[] => {
  const nextLimitedOffer = offers
    .filter(({ soldUpTo }) => soldUpTo !== undefined && soldUpTo > soldLicenses)
    .sort((first, second) => first.soldUpTo! - second.soldUpTo!)[0];

  return offers.filter(
    (offer) => offer.soldUpTo === undefined || offer === nextLimitedOffer
  );
};
