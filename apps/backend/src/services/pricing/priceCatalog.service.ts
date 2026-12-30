import { logger } from '@logger';
import { OrganizationModel } from '@schemas/organization.schema';
import {
  getOffersOnSale,
  getPlanOfOffer,
  type Offer,
  OFFERS,
} from '@utils/offers';
import type Stripe from 'stripe';
import type { Plan } from '@/types/plan.types';

/** An offer with the Stripe price that charges it. */
export type PricedOffer = Offer & {
  priceId: string;
  /** Amount before discount, in cents. */
  unitAmount: number;
  currency: string;
};

/** A priced offer a customer can buy now. */
export type OfferOnSale = PricedOffer & {
  /** Licenses left at this price. */
  remainingLicenses?: number;
  /** Price once they are sold, in cents. */
  nextUnitAmount?: number;
};

/** Delay before a price changed in Stripe is shown. */
const CATALOG_LIFETIME_MS = 5 * 60 * 1000;

let cachedCatalog: { offers: PricedOffer[]; expiresAt: number } | undefined;

/** Forgets the prices read from Stripe. */
export const clearPriceCatalog = (): void => {
  cachedCatalog = undefined;
};

/** Prices of the offers, by lookup key. An offer without price is left out. */
export const getPriceCatalog = async (
  stripe: Stripe
): Promise<PricedOffer[]> => {
  if (cachedCatalog && cachedCatalog.expiresAt > Date.now()) {
    return cachedCatalog.offers;
  }

  const { data: prices } = await stripe.prices.list({
    lookup_keys: OFFERS.map(({ lookupKey }) => lookupKey),
    active: true,
    limit: 100,
  });

  const offers = OFFERS.flatMap((offer): PricedOffer[] => {
    const price = prices.find(
      ({ lookup_key }) => lookup_key === offer.lookupKey
    );

    if (!price?.unit_amount) {
      logger.warn(`No Stripe price for ${offer.lookupKey}`);
      return [];
    }

    return [
      {
        ...offer,
        priceId: price.id,
        unitAmount: price.unit_amount,
        currency: price.currency,
      },
    ];
  });

  // Nothing found is likely a wrong configuration: read again next time
  if (offers.length > 0) {
    cachedCatalog = { offers, expiresAt: Date.now() + CATALOG_LIFETIME_MS };
  }

  return offers;
};

/** Number of organizations holding a lifetime license. */
const countLifetimeLicenses = async (): Promise<number> =>
  OrganizationModel.countDocuments({
    'plan.type': 'LIFETIME',
    'plan.status': 'active',
  });

/** Offers a customer can buy now, with the lifetime licenses left. */
export const getAvailableOffers = async (
  stripe: Stripe
): Promise<OfferOnSale[]> => {
  const [catalog, soldLicenses] = await Promise.all([
    getPriceCatalog(stripe),
    countLifetimeLicenses(),
  ]);

  return getOffersOnSale(catalog, soldLicenses).map((offer) => {
    const { soldUpTo } = offer;

    if (soldUpTo === undefined) return offer;

    const nextOffer = getOffersOnSale(catalog, soldUpTo).find(
      (candidate) => candidate.soldUpTo !== undefined
    );

    return {
      ...offer,
      remainingLicenses: soldUpTo - soldLicenses,
      ...(nextOffer ? { nextUnitAmount: nextOffer.unitAmount } : {}),
    };
  });
};

/**
 * Plan stored on the organization that pays a price. Read from the metadata of
 * the price, so that the subscribers of a replaced one keep their plan.
 */
export const getPlanOfPrice = async (
  stripe: Stripe,
  priceId: string
): Promise<Pick<Plan, 'period' | 'type'>> => {
  const { metadata } = await stripe.prices.retrieve(priceId);
  const offer = OFFERS.find(
    ({ plan, period }) => plan === metadata.plan && period === metadata.period
  );

  if (offer) return getPlanOfOffer(offer);

  logger.warn(`Price ${priceId} belongs to no plan`);

  return { period: undefined, type: 'FREE' };
};
