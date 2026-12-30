/**
 * Creates in Stripe the prices of `src/utils/offers.ts`. A price cannot change
 * its amount: a new one is created and takes the lookup key, which the backend
 * reads. Current subscribers keep the price they pay.
 *
 * Usage (from apps/backend), with the Stripe account of the environment:
 *   bun scripts/sync-stripe-prices.ts            # dry run
 *   bun scripts/sync-stripe-prices.ts --apply    # write changes
 */
import type { OfferPlan } from '@intlayer/backend-contract/stripe';
import Stripe from 'stripe';
import { OFFER_CURRENCY, OFFERS, type Offer } from '../src/utils/offers';

const PRODUCTS = {
  premium: { id: 'intlayer_premium', name: 'Intlayer Premium' },
  enterprise: { id: 'intlayer_business', name: 'Intlayer Business' },
  lifetime: { id: 'intlayer_lifetime', name: 'Intlayer Lifetime' },
} as const satisfies Record<OfferPlan, { id: string; name: string }>;

const RECURRING_INTERVALS = {
  monthly: { interval: 'month' },
  yearly: { interval: 'year' },
  lifetime: undefined,
} as const satisfies Record<
  Offer['period'],
  Stripe.PriceCreateParams.Recurring | undefined
>;

const shouldApply = process.argv.includes('--apply');

/** Products found or created by this run. */
const knownProductIds = new Set<string>();

/** Creates the product of a plan, unless it exists. */
const ensureProduct = async (
  stripe: Stripe,
  plan: OfferPlan
): Promise<string> => {
  const { id, name } = PRODUCTS[plan];
  if (knownProductIds.has(id)) return id;

  const { data: products } = await stripe.products.list({ ids: [id] });

  if (products.length === 0) {
    console.log(`+ product ${id} (${name})`);
    if (shouldApply) await stripe.products.create({ id, name });
  }

  knownProductIds.add(id);

  return id;
};

const syncOffer = async (stripe: Stripe, offer: Offer): Promise<boolean> => {
  const { plan, period, lookupKey, amount } = offer;
  const { data: prices } = await stripe.prices.list({
    lookup_keys: [lookupKey],
    limit: 1,
  });
  const currentPrice = prices[0];

  if (
    currentPrice?.active &&
    currentPrice.unit_amount === amount &&
    currentPrice.currency === OFFER_CURRENCY
  ) {
    console.log(`= ${lookupKey}: ${amount / 100} (${currentPrice.id})`);
    return false;
  }

  const product = await ensureProduct(stripe, plan);
  const previousAmount = currentPrice?.unit_amount;

  console.log(
    `+ ${lookupKey}: ${previousAmount ? `${previousAmount / 100} → ` : ''}${amount / 100} ${OFFER_CURRENCY}`
  );

  if (shouldApply) {
    await stripe.prices.create({
      product,
      currency: OFFER_CURRENCY,
      unit_amount: amount,
      recurring: RECURRING_INTERVALS[period],
      lookup_key: lookupKey,
      transfer_lookup_key: true,
      // Read once another price has the lookup key
      metadata: { plan, period },
    });
  }

  return true;
};

const syncStripePrices = async (): Promise<void> => {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is missing');

  const isLive = !secretKey.includes('_test_');
  console.log(`Stripe ${isLive ? 'LIVE' : 'test'} mode`);

  const stripe = new Stripe(secretKey);
  let changeCount = 0;

  // One at a time: offers of one plan share their product
  for (const offer of OFFERS) {
    if (await syncOffer(stripe, offer)) changeCount += 1;
  }

  console.log(
    shouldApply
      ? `${changeCount} price(s) created`
      : `${changeCount} price(s) to create: run again with --apply`
  );
};

await syncStripePrices();
