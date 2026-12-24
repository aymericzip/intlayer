import type { RenameId } from '@utils/mongoDB/types';
import type { Document, Model, ObjectIdToString, Types } from 'mongoose';
import type { Organization } from './organization.types';
import type { User } from './user.types';

export type AffiliateStatus = 'pending' | 'onboarding' | 'active' | 'suspended';
export type CommissionType = 'recurring' | 'one_time';
export type ConversionStatus =
  | 'pending'
  | 'converted'
  | 'canceled'
  | 'refunded';
export type PayoutStatus = 'pending' | 'paid' | 'failed';

export type StripeAccountType = 'express' | 'standard';

export type AffiliateData = {
  userId: User['id'];
  stripeAccountId?: string;
  stripeAccountType?: StripeAccountType;
  referralCode: string;
  status: AffiliateStatus;
  commissionRate: number; // percentage (e.g. 20 for 20%)
  commissionType: CommissionType;
  chargesEnabled?: boolean;
  payoutsEnabled?: boolean;
  activatedAt?: Date;
  stripeOnboardingInitiated?: boolean;
};

export type Affiliate = AffiliateData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type AffiliateAPI = ObjectIdToString<Affiliate>;
export type AffiliateSchema = RenameId<Affiliate>;
export type AffiliateModelType = Model<Affiliate>;
export type AffiliateDocument = Document<unknown, {}, Affiliate> & Affiliate;

/**
 * `canceled`: the payment was refunded, nothing is due anymore.
 * `reversal_failed`: a paid commission could not be taken back.
 */
export type CommissionStatus = PayoutStatus | 'canceled' | 'reversal_failed';

/** Payment of a referred organization, and the commission it earns. */
export type AffiliatePayment = {
  /** Stripe invoice or payment intent. */
  paymentId: string;
  grossAmount: number; // in cents
  commissionRate: number; // rate at the time of the payment
  commissionAmount: number; // in cents
  currency: string;
  refundedAmount?: number; // in cents, part of grossAmount
  disputedAmount?: number; // in cents, lost in a dispute
  payoutStatus: CommissionStatus;
  payoutId?: string;
  payoutAttempts: number;
  failureReason?: string;
  createdAt: Date;
};

/** Commission of an affiliate, as listed to the administrators. */
export type AffiliatePayout = Pick<
  AffiliatePayment,
  | 'paymentId'
  | 'commissionAmount'
  | 'currency'
  | 'payoutStatus'
  | 'failureReason'
  | 'createdAt'
> & { organizationId: string };

export type AffiliateReferralData = {
  affiliateId: Affiliate['id'];
  referredOrganizationId: Organization['id'];
  subscriptionId?: string;
  commissionAmount?: number; // in cents
  commissionCurrency?: string;
  conversionStatus: ConversionStatus;
  payoutStatus: PayoutStatus;
  payoutId?: string;
  /** Empty on the referrals converted before the payments were recorded. */
  payments?: AffiliatePayment[];
};

export type AffiliateReferral = AffiliateReferralData & {
  id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type AffiliateReferralSchema = RenameId<AffiliateReferral>;
export type AffiliateReferralModelType = Model<AffiliateReferral>;
export type AffiliateReferralDocument = Document<
  unknown,
  {},
  AffiliateReferral
> &
  AffiliateReferral;

export type AffiliateStats = {
  affiliate: AffiliateAPI;
  totalReferrals: number;
  convertedReferrals: number;
  pendingReferrals: number;
  totalCommissionEarned: number; // in cents
  pendingCommission: number; // in cents
  referralLink: string;
};
