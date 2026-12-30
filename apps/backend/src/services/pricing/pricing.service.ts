import type { OfferPeriod, OfferPlan } from '@intlayer/backend-contract/stripe';
import { GenericError } from '@utils/errors';
import Stripe from 'stripe';
import { getAvailableOffers, type OfferOnSale } from './priceCatalog.service';
import {
  type AppliedPromotion,
  getBestPromotion,
  getUsablePromotions,
} from './promotion.service';

export type PricingResult = Record<
  string,
  {
    originalTotal: number;
    discountApplied: number;
    discountType: 'amount' | 'percentage' | null;
    finalTotal: number;
    currency: string;
    planType: 'premium' | 'enterprise' | 'one_time' | 'unknown';
    period: 'monthly' | 'yearly' | 'one_time' | 'unknown';
    promotion?: {
      code: string;
      isPublic: boolean;
      expiresAt?: Date;
      remainingRedemptions?: number;
    };
    remainingLicenses?: number;
    nextTotal?: number;
  }
>;

/** What a customer pays for an offer. */
export type OfferQuote = {
  offer: OfferOnSale;
  appliedPromotion?: AppliedPromotion;
  /** In cents, after discount. */
  finalAmount: number;
};

const getQuote = (
  offer: OfferOnSale,
  promotions: Parameters<typeof getBestPromotion>[0]
): OfferQuote => {
  const appliedPromotion = getBestPromotion(promotions, offer);

  return {
    offer,
    appliedPromotion,
    finalAmount: offer.unitAmount - (appliedPromotion?.discount ?? 0),
  };
};

const toPricingEntry = ({
  offer,
  appliedPromotion,
  finalAmount,
}: OfferQuote): PricingResult[string] => {
  const { plan, period, remainingLicenses, nextUnitAmount } = offer;
  const promotion = appliedPromotion?.promotion;

  return {
    originalTotal: offer.unitAmount,
    discountApplied: appliedPromotion?.discount ?? 0,
    discountType: promotion?.discountType ?? null,
    finalTotal: finalAmount,
    currency: offer.currency,
    planType: plan === 'lifetime' ? 'one_time' : plan,
    period: period === 'lifetime' ? 'one_time' : period,
    ...(promotion
      ? {
          promotion: {
            code: promotion.code,
            isPublic: promotion.isPublic,
            ...(promotion.expiresAt ? { expiresAt: promotion.expiresAt } : {}),
            ...(promotion.remainingRedemptions !== undefined
              ? { remainingRedemptions: promotion.remainingRedemptions }
              : {}),
          },
        }
      : {}),
    ...(remainingLicenses !== undefined ? { remainingLicenses } : {}),
    ...(nextUnitAmount !== undefined ? { nextTotal: nextUnitAmount } : {}),
  };
};

/**
 * Prices of the offers on sale, by Stripe price ID, after the best discount.
 *
 * @param promoCode - Code typed by the customer.
 */
export const getPricing = async (
  promoCode?: string
): Promise<PricingResult> => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const [offers, promotions] = await Promise.all([
    getAvailableOffers(stripe),
    getUsablePromotions(stripe, promoCode),
  ]);

  return Object.fromEntries(
    offers.map((offer) => [
      offer.priceId,
      toPricingEntry(getQuote(offer, promotions)),
    ])
  );
};

/**
 * Quote of the offer a checkout starts for, computed as on the pricing page.
 *
 * @throws GenericError `OFFER_NOT_AVAILABLE` when it is not on sale (anymore).
 */
export const getCheckoutQuote = async (
  stripe: Stripe,
  { plan, period }: { plan: OfferPlan; period: OfferPeriod },
  promoCode?: string
): Promise<OfferQuote> => {
  const [offers, promotions] = await Promise.all([
    getAvailableOffers(stripe),
    getUsablePromotions(stripe, promoCode),
  ]);
  const offer = offers.find(
    (candidate) => candidate.plan === plan && candidate.period === period
  );

  if (!offer) throw new GenericError('OFFER_NOT_AVAILABLE', { plan, period });

  return getQuote(offer, promotions);
};
