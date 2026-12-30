import type { OfferPeriod, OfferPlan } from '@intlayer/backend-contract/stripe';
import { logger } from '@logger';
import { PromoCodeModel } from '@schemas/promoCode.schema';
import {
  isPromoCodeUsable,
  toSmallestCurrencyUnit,
} from '@services/promoCode.service';
import type Stripe from 'stripe';
import type { PromoCodeDocument } from '@/types/promoCode.types';

/** Price a promotion is applied to. */
export type PromotionTarget = {
  plan: OfferPlan;
  period: OfferPeriod;
  /** In cents. */
  unitAmount: number;
  currency: string;
};

/** A discount that can be used now. */
export type Promotion = {
  code: string;
  couponId: string;
  discountType: 'percentage' | 'amount';
  /** Percentage, or amount in the smallest unit of the currency. */
  discountValue: number;
  currency?: string;
  isPublic: boolean;
  plans: OfferPlan[];
  periods: OfferPeriod[];
  expiresAt?: Date;
  remainingRedemptions?: number;
  /** Missing for a coupon created in Stripe only. */
  promoCodeId?: string;
  affiliateId?: string;
};

/** A promotion with what it takes off a price. */
export type AppliedPromotion = {
  promotion: Promotion;
  /** In cents. */
  discount: number;
};

const toPromotion = (promoCode: PromoCodeDocument): Promotion => {
  const isAmount = promoCode.discountType === 'amount';
  const currency = promoCode.currency ?? 'usd';

  return {
    code: promoCode.code,
    couponId: promoCode.stripeCouponId,
    discountType: promoCode.discountType,
    discountValue: isAmount
      ? toSmallestCurrencyUnit(promoCode.discountValue, currency)
      : promoCode.discountValue,
    ...(isAmount ? { currency } : {}),
    isPublic: Boolean(promoCode.isPublic),
    plans: [...(promoCode.plans ?? [])],
    periods: [...(promoCode.periods ?? [])],
    expiresAt: promoCode.expiresAt,
    ...(promoCode.maxRedemptions
      ? {
          remainingRedemptions: Math.max(
            promoCode.maxRedemptions - promoCode.timesRedeemed,
            0
          ),
        }
      : {}),
    promoCodeId: String(promoCode.id),
    ...(promoCode.affiliateId
      ? { affiliateId: String(promoCode.affiliateId) }
      : {}),
  };
};

/** Coupon created in Stripe only, found by its name. */
const findStripeCoupon = async (
  stripe: Stripe,
  code: string
): Promise<Promotion | undefined> => {
  const { data: coupons } = await stripe.coupons.list({ limit: 100 });
  const coupon = coupons.find(({ name, valid }) => name === code && valid);

  if (!coupon) return undefined;

  return {
    code,
    couponId: coupon.id,
    ...(coupon.percent_off
      ? { discountType: 'percentage', discountValue: coupon.percent_off }
      : {
          discountType: 'amount',
          discountValue: coupon.amount_off ?? 0,
          currency: coupon.currency ?? 'usd',
        }),
    isPublic: false,
    plans: [],
    periods: [],
  };
};

/**
 * Promotions a customer can use now: the public ones, and the code they typed.
 * A lookup that fails gives no discount rather than no price.
 */
export const getUsablePromotions = async (
  stripe: Stripe,
  typedCode?: string
): Promise<Promotion[]> => {
  const code = typedCode?.trim();

  try {
    const promoCodes = await PromoCodeModel.find({
      $or: [
        { isPublic: true, active: true },
        ...(code ? [{ code: code.toUpperCase() }] : []),
      ],
    });
    const promotions = promoCodes
      .filter((promoCode) => isPromoCodeUsable(promoCode))
      .map(toPromotion);

    // A code of ours that is over must not reach Stripe: its coupon remains
    const isKnownCode = promoCodes.some(
      (promoCode) => promoCode.code === code?.toUpperCase()
    );
    const stripeCoupon =
      code && !isKnownCode ? await findStripeCoupon(stripe, code) : undefined;

    return stripeCoupon ? [...promotions, stripeCoupon] : promotions;
  } catch (error) {
    logger.error('Error retrieving the promotions:', error);
    return [];
  }
};

/** What a promotion takes off a price, in cents: `0` when it does not apply. */
export const getDiscount = (
  promotion: Promotion,
  { plan, period, unitAmount, currency }: PromotionTarget
): number => {
  const { plans, periods, discountType, discountValue } = promotion;

  if (plans.length > 0 && !plans.includes(plan)) return 0;
  if (periods.length > 0 && !periods.includes(period)) return 0;

  if (discountType === 'percentage') {
    return Math.min(Math.round((unitAmount * discountValue) / 100), unitAmount);
  }

  return promotion.currency === currency
    ? Math.min(discountValue, unitAmount)
    : 0;
};

/** The promotion that takes the most off a price, if any. */
export const getBestPromotion = (
  promotions: readonly Promotion[],
  target: PromotionTarget
): AppliedPromotion | undefined =>
  promotions
    .map((promotion) => ({
      promotion,
      discount: getDiscount(promotion, target),
    }))
    .filter(({ discount }) => discount > 0)
    .sort((first, second) => second.discount - first.discount)[0];

/**
 * Counts a paid use of a promo code, once per payment.
 *
 * @param promoCodeId - Promo code of the checkout.
 * @param paymentId - Stripe subscription or payment intent.
 */
export const recordRedemption = async (
  promoCodeId: string,
  paymentId: string
): Promise<void> => {
  await PromoCodeModel.updateOne(
    { _id: promoCodeId, redeemedPaymentIds: { $ne: paymentId } },
    {
      $inc: { timesRedeemed: 1 },
      $push: { redeemedPaymentIds: paymentId },
    }
  );
};
