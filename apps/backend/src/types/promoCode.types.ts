import type { OfferPeriod, OfferPlan } from '@intlayer/backend-contract/stripe';
import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';

export type PromoCodeData = {
  code: string;
  stripeCouponId: string;
  stripePromotionCodeId?: string;
  affiliateId?: Types.ObjectId;
  discountType: 'percentage' | 'amount';
  discountValue: number;
  currency?: string;
  maxRedemptions?: number;
  /** Paid checkouts only. */
  timesRedeemed: number;
  /** Payments already counted: Stripe sends an event several times. */
  redeemedPaymentIds?: string[];
  active: boolean;
  /** Shown on the pricing page and applied without typing the code. */
  isPublic?: boolean;
  /** Plans it applies to, all of them when empty. */
  plans?: OfferPlan[];
  /** Billing periods it applies to, all of them when empty. */
  periods?: OfferPeriod[];
  startsAt?: Date;
  expiresAt?: Date;
};

export type PromoCode = PromoCodeData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type PromoCodeAPI = ObjectIdToString<
  Omit<PromoCode, 'redeemedPaymentIds'>
>;
export type PromoCodeSchema = RenameId<PromoCode>;
export type PromoCodeModelType = Model<PromoCode>;
export type PromoCodeDocument = Document<unknown, {}, PromoCode> & PromoCode;
