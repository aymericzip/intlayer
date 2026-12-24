import { model, Schema } from 'mongoose';
import type {
  AffiliateModelType,
  AffiliatePayment,
  AffiliateReferralModelType,
  AffiliateReferralSchema,
  AffiliateSchema,
} from '@/types/affiliate.types';

const toJSONTransform = (_doc: any, ret: any) => {
  const { _id, ...rest } = ret;
  return { ...rest, id: _id.toString() };
};

const toObjectTransform = (_doc: any, ret: any) => {
  const { _id, ...rest } = ret;
  return { ...rest, id: _id };
};

const schemaOptions = {
  timestamps: true,
  toJSON: { virtuals: true, versionKey: false, transform: toJSONTransform },
  toObject: { virtuals: true, transform: toObjectTransform },
};

export const affiliateSchema = new Schema<AffiliateSchema>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
    stripeAccountId: {
      type: String,
      required: false,
    },
    referralCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'onboarding', 'active', 'suspended'],
      default: 'pending',
    },
    commissionRate: {
      type: Number,
      default: 20,
      min: 0,
      max: 100,
    },
    commissionType: {
      type: String,
      enum: ['recurring', 'one_time'],
      default: 'one_time',
    },
    stripeAccountType: {
      type: String,
      enum: ['express', 'standard'],
      required: false,
    },
    chargesEnabled: { type: Boolean, required: false },
    payoutsEnabled: { type: Boolean, required: false },
    activatedAt: { type: Date, required: false },
    stripeOnboardingInitiated: {
      type: Boolean,
      required: false,
      default: false,
    },
  },
  schemaOptions
);

export const AffiliateModel = model<AffiliateSchema, AffiliateModelType>(
  'affiliate',
  affiliateSchema
);

const affiliatePaymentSchema = new Schema<AffiliatePayment>(
  {
    paymentId: { type: String, required: true },
    grossAmount: { type: Number, required: true },
    commissionRate: { type: Number, required: true },
    commissionAmount: { type: Number, required: true },
    currency: { type: String, required: true },
    refundedAmount: { type: Number, required: false },
    disputedAmount: { type: Number, required: false },
    payoutStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'canceled', 'reversal_failed'],
      default: 'pending',
    },
    payoutId: { type: String, required: false },
    payoutAttempts: { type: Number, default: 0 },
    failureReason: { type: String, required: false },
    createdAt: { type: Date, required: true },
  },
  { _id: false }
);

export const affiliateReferralSchema = new Schema<AffiliateReferralSchema>(
  {
    affiliateId: {
      type: Schema.Types.ObjectId,
      ref: 'affiliate',
      required: true,
    },
    referredOrganizationId: {
      type: Schema.Types.ObjectId,
      ref: 'organization',
      required: true,
    },
    subscriptionId: {
      type: String,
      required: false,
    },
    commissionAmount: {
      type: Number,
      required: false,
    },
    commissionCurrency: {
      type: String,
      required: false,
    },
    conversionStatus: {
      type: String,
      enum: ['pending', 'converted', 'canceled', 'refunded'],
      default: 'pending',
    },
    payoutStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    payoutId: {
      type: String,
      required: false,
    },
    payments: { type: [affiliatePaymentSchema], default: [] },
  },
  schemaOptions
);

export const AffiliateReferralModel = model<
  AffiliateReferralSchema,
  AffiliateReferralModelType
>('affiliateReferral', affiliateReferralSchema);
