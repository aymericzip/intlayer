import { PromoCodeModel } from '@schemas/promoCode.schema';
import { escapeRegularExpression } from '@utils/escapeRegularExpression';
import Stripe from 'stripe';
import type { PromoCodeData, PromoCodeDocument } from '@/types/promoCode.types';

/** Converts an amount to the smallest unit of its currency, as Stripe expects. */
export const toSmallestCurrencyUnit = (
  amount: number,
  currency: string
): number => {
  const { maximumFractionDigits = 2 } = new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
  }).resolvedOptions();

  return Math.round(amount * 10 ** maximumFractionDigits);
};

/** Whether a promo code can be used: enabled, in its dates, with uses left. */
export const isPromoCodeUsable = (
  {
    active,
    startsAt,
    expiresAt,
    maxRedemptions,
    timesRedeemed = 0,
  }: Pick<
    PromoCodeData,
    'active' | 'startsAt' | 'expiresAt' | 'maxRedemptions'
  > &
    Partial<Pick<PromoCodeData, 'timesRedeemed'>>,
  now = new Date()
): boolean =>
  active &&
  (!startsAt || startsAt <= now) &&
  (!expiresAt || expiresAt > now) &&
  (!maxRedemptions || timesRedeemed < maxRedemptions);

/** Fields of a promo code that change without a new Stripe coupon. */
type PromoCodeScope = Partial<
  Pick<
    PromoCodeData,
    | 'isPublic'
    | 'plans'
    | 'periods'
    | 'maxRedemptions'
    | 'startsAt'
    | 'expiresAt'
  >
>;

export const createPromoCode = async (
  body: {
    code: string;
    discountType: 'percentage' | 'amount';
    /** Percentage, or amount in the main unit of the currency (10 = $10). */
    discountValue: number;
    currency?: string;
    affiliateId?: string;
  } & PromoCodeScope
): Promise<PromoCodeDocument> => {
  const {
    code,
    discountType,
    discountValue,
    currency = 'usd',
    affiliateId,
    maxRedemptions,
    isPublic,
    plans,
    periods,
    startsAt,
    expiresAt,
  } = body;

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  const couponPayload: Stripe.CouponCreateParams = {
    name: code.toUpperCase(),
    ...(discountType === 'percentage'
      ? { percent_off: discountValue }
      : {
          amount_off: toSmallestCurrencyUnit(discountValue, currency),
          currency,
        }),
    duration: 'once',
  };
  // The maximum of uses stays on our side: Stripe counts abandoned checkouts
  const coupon = await stripe.coupons.create(couponPayload);

  const promoPayload: Stripe.PromotionCodeCreateParams = {
    promotion: {
      type: 'coupon',
      coupon: coupon.id,
    },
    code: code.toUpperCase(),
  };
  if (expiresAt)
    promoPayload.expires_at = Math.floor(expiresAt.getTime() / 1000);
  const promotionCode = await stripe.promotionCodes.create(promoPayload);

  const promoCodeDoc = await PromoCodeModel.create({
    code: code.toUpperCase(),
    stripeCouponId: coupon.id,
    stripePromotionCodeId: promotionCode.id,
    affiliateId: affiliateId ?? undefined,
    discountType,
    discountValue,
    currency: discountType === 'amount' ? currency : undefined,
    maxRedemptions,
    timesRedeemed: 0,
    active: true,
    isPublic,
    plans,
    periods,
    startsAt,
    expiresAt,
  });

  return promoCodeDoc;
};

/** Filters of the promo code list. */
type PromoCodeListFilters = {
  affiliateId?: string;
  /** Part of the code, in any case. */
  search?: string;
};

/** MongoDB query of the promo code list filters. */
export const getPromoCodeQuery = ({
  affiliateId,
  search,
}: PromoCodeListFilters): Record<string, unknown> => ({
  ...(affiliateId && { affiliateId }),
  ...(search?.trim() && {
    code: { $regex: escapeRegularExpression(search.trim()), $options: 'i' },
  }),
});

export const getPromoCodes = async (
  skip = 0,
  limit = 20,
  filters: PromoCodeListFilters = {}
): Promise<PromoCodeDocument[]> =>
  PromoCodeModel.find(getPromoCodeQuery(filters))
    .sort({ createdAt: -1, _id: 1 })
    .skip(skip)
    .limit(limit);

export const countPromoCodes = async (
  filters: PromoCodeListFilters = {}
): Promise<number> => PromoCodeModel.countDocuments(getPromoCodeQuery(filters));

export const getPromoCodeById = async (
  id: string
): Promise<PromoCodeDocument | null> => PromoCodeModel.findById(id);

/** Promo code applied to the visitors of an affiliate's referral link. */
export const getUsablePromoCodeOfAffiliate = async (
  affiliateId: string
): Promise<PromoCodeDocument | null> => {
  const promoCodes = await PromoCodeModel.find({ affiliateId, active: true });

  return promoCodes.find((promoCode) => isPromoCodeUsable(promoCode)) ?? null;
};

export const updatePromoCode = async (
  id: string,
  update: {
    affiliateId?: string | null;
    active?: boolean;
  } & PromoCodeScope
): Promise<PromoCodeDocument | null> => {
  const { affiliateId: _affiliateId, ...fields } = update;
  const $set: Record<string, unknown> = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined)
  );
  const $unset: Record<string, unknown> = {};

  if (update.affiliateId === null) {
    $unset.affiliateId = '';
  } else if (update.affiliateId !== undefined) {
    $set.affiliateId = update.affiliateId;
  }

  const op: Record<string, unknown> = {};
  if (Object.keys($set).length > 0) op.$set = $set;
  if (Object.keys($unset).length > 0) op.$unset = $unset;

  return PromoCodeModel.findByIdAndUpdate(id, op, { new: true });
};

export const deletePromoCode = async (
  id: string
): Promise<PromoCodeDocument | null> => {
  const promoCode = await PromoCodeModel.findById(id);
  if (!promoCode) return null;

  if (promoCode.stripePromotionCodeId) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
      await stripe.promotionCodes.update(promoCode.stripePromotionCodeId, {
        active: false,
      });
    } catch {
      // best-effort — continue even if Stripe call fails
    }
  }

  return PromoCodeModel.findByIdAndUpdate(id, { active: false }, { new: true });
};
