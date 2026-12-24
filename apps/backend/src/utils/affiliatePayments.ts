import type {
  AffiliatePayment,
  AffiliateReferralDocument,
} from '@/types/affiliate.types';

/** Share of a payment earned by the affiliate, in the smallest currency unit. */
export const computeCommission = (
  grossAmount: number,
  commissionRate: number
) => Math.round(grossAmount * (commissionRate / 100));

/** Commission still due on a payment, once its refunds are deducted. */
export const getDueCommission = ({
  grossAmount,
  commissionRate,
  refundedAmount = 0,
  disputedAmount = 0,
}: Pick<
  AffiliatePayment,
  'grossAmount' | 'commissionRate' | 'refundedAmount' | 'disputedAmount'
>): number =>
  computeCommission(
    Math.max(0, grossAmount - refundedAmount - disputedAmount),
    commissionRate
  );

/** Id given to the first payment of a referral that did not record it. */
export const getLegacyPaymentId = ({
  id,
}: Pick<AffiliateReferralDocument, 'id'>): string => `legacy-${id}`;

/**
 * Payments of a referral. A referral converted before the payments were
 * recorded one by one only holds its first payment, in its own fields.
 */
export const getReferralPayments = (
  referral: Pick<
    AffiliateReferralDocument,
    | 'id'
    | 'payments'
    | 'conversionStatus'
    | 'commissionAmount'
    | 'commissionCurrency'
    | 'payoutStatus'
    | 'payoutId'
    | 'updatedAt'
  >,
  commissionRate: number
): AffiliatePayment[] => {
  if (referral.payments?.length) return referral.payments;

  if (referral.conversionStatus !== 'converted' || !referral.commissionAmount) {
    return [];
  }

  return [
    {
      paymentId: getLegacyPaymentId(referral),
      grossAmount: referral.commissionAmount,
      commissionRate,
      commissionAmount: computeCommission(
        referral.commissionAmount,
        commissionRate
      ),
      currency: referral.commissionCurrency ?? 'usd',
      payoutStatus: referral.payoutStatus,
      payoutId: referral.payoutId,
      payoutAttempts: 0,
      createdAt: referral.updatedAt,
    },
  ];
};
