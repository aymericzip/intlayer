import { logger } from '@logger';
import { AffiliateReferralModel } from '@schemas/affiliate.schema';
import { getAffiliateById } from '@services/affiliate.service';
import {
  computeCommission,
  getDueCommission,
  getLegacyPaymentId,
  getReferralPayments,
} from '@utils/affiliatePayments';
import Stripe from 'stripe';
import type {
  AffiliateDocument,
  AffiliatePayment,
  AffiliatePayout,
  AffiliateReferralDocument,
  CommissionStatus,
} from '@/types/affiliate.types';
import type { Organization } from '@/types/organization.types';

/**
 * Stripe errors that do not tell whether the transfer was created. The next
 * attempt must reuse the same idempotency key.
 */
const AMBIGUOUS_STRIPE_ERRORS = ['StripeConnectionError', 'StripeAPIError'];

/** Error code of a request sent while an identical one is running. */
const IDEMPOTENCY_KEY_IN_USE = 'idempotency_key_in_use';

/** Saves the first payment of an older referral in its list of payments. */
const saveLegacyPayment = async (
  referral: AffiliateReferralDocument,
  commissionRate: number
): Promise<void> => {
  if (referral.payments?.length) return;

  const legacyPayments = getReferralPayments(referral, commissionRate);
  if (legacyPayments.length === 0) return;

  await AffiliateReferralModel.updateOne(
    { _id: referral.id, 'payments.0': { $exists: false } },
    { $push: { payments: { $each: legacyPayments } } }
  );
};

/** The only referral of an organization: the converted one, else the pending one. */
const getReferralOfOrganization = async (
  organizationId: Organization['id'] | string
): Promise<AffiliateReferralDocument | null> => {
  const referredOrganizationId = String(organizationId);

  return (
    (await AffiliateReferralModel.findOne({
      referredOrganizationId,
      conversionStatus: 'converted',
    }).sort({ createdAt: 1 })) ??
    (await AffiliateReferralModel.findOne({
      referredOrganizationId,
      conversionStatus: 'pending',
    }).sort({ updatedAt: -1 }))
  );
};

export type ReferredPayment = {
  organizationId: Organization['id'] | string;
  /** Stripe invoice or payment intent. Identifies the payment across events. */
  paymentId: string;
  /** Subscription, or payment intent of a one-time purchase. */
  subscriptionId: string;
  /** Whether the payment starts the subscription, rather than renews it. */
  isFirstPayment: boolean;
  /** Amount paid, in the smallest currency unit. */
  amount: number;
  currency: string;
};

export type RecordedCommission = {
  affiliate: AffiliateDocument;
  referral: AffiliateReferralDocument;
  payment: AffiliatePayment;
  /** False when another Stripe event already recorded the payment. */
  isNew: boolean;
  /** Whether the payment converted the referral. */
  isConversion: boolean;
};

/**
 * Records the commission of a payment made by a referred organization, once
 * per payment. A one-time commission covers the first payment only, a
 * recurring one covers every renewal.
 */
export const recordCommission = async (
  referredPayment: ReferredPayment
): Promise<RecordedCommission | null> => {
  const {
    organizationId,
    paymentId,
    subscriptionId,
    isFirstPayment,
    amount,
    currency,
  } = referredPayment;

  const referral = await getReferralOfOrganization(organizationId);
  if (!referral) return null;

  const affiliate = await getAffiliateById(referral.affiliateId);
  if (!affiliate || affiliate.status === 'suspended') return null;

  const recordedPayment = referral.payments?.find(
    (payment) => payment.paymentId === paymentId
  );
  if (recordedPayment) {
    return {
      affiliate,
      referral,
      payment: recordedPayment,
      isNew: false,
      isConversion: false,
    };
  }

  const isConversion = referral.conversionStatus === 'pending';

  if (!isConversion) {
    if (affiliate.commissionType !== 'recurring') return null;

    // Late event of the payment an older referral was converted with
    const isLegacyConversion =
      !referral.payments?.length &&
      isFirstPayment &&
      referral.subscriptionId === subscriptionId;
    if (isLegacyConversion) return null;

    await saveLegacyPayment(referral, affiliate.commissionRate);
  }

  const commissionAmount = computeCommission(amount, affiliate.commissionRate);
  if (commissionAmount <= 0) return null;

  const payment: AffiliatePayment = {
    paymentId,
    grossAmount: amount,
    commissionRate: affiliate.commissionRate,
    commissionAmount,
    currency: currency.toLowerCase(),
    payoutStatus: 'pending',
    payoutAttempts: 0,
    createdAt: new Date(),
  };

  const updatedReferral = await AffiliateReferralModel.findOneAndUpdate(
    {
      _id: referral.id,
      conversionStatus: referral.conversionStatus,
      'payments.paymentId': { $ne: paymentId },
    },
    {
      $push: { payments: payment },
      ...(isConversion && {
        $set: { conversionStatus: 'converted', subscriptionId },
      }),
    },
    { returnDocument: 'after' }
  );

  // A concurrent event changed the referral: start again from its new state
  if (!updatedReferral) return recordCommission(referredPayment);

  return {
    affiliate,
    referral: updatedReferral,
    payment,
    isNew: true,
    isConversion,
  };
};

const UNPAID_STATUSES: CommissionStatus[] = ['pending', 'failed'];

/** Matches a payment of a referral, for the `payments.$` updates. */
const getPaymentQuery = (
  referralId: AffiliateReferralDocument['id'],
  paymentId: string,
  statuses?: CommissionStatus[]
) => ({
  _id: referralId,
  payments: {
    $elemMatch: {
      paymentId,
      ...(statuses && { payoutStatus: { $in: statuses } }),
    },
  },
});

/** Saves a refused Stripe request, to be retried from the Studio. */
const saveStripeFailure = async (
  paymentQuery: ReturnType<typeof getPaymentQuery>,
  failedStatus: 'failed' | 'reversal_failed',
  error: unknown
): Promise<void> => {
  const { type, message } = error as Partial<Stripe.errors.StripeError>;

  await AffiliateReferralModel.updateOne(paymentQuery, {
    $set: {
      'payments.$.payoutStatus': failedStatus,
      'payments.$.failureReason': message ?? 'Unknown error',
    },
    // Stripe replays a refused request: a new attempt needs a new key
    ...(!AMBIGUOUS_STRIPE_ERRORS.includes(type ?? '') && {
      $inc: { 'payments.$.payoutAttempts': 1 },
    }),
  });
};

/**
 * Takes back the part of a paid commission that is no longer due. Never
 * throws: a failure is saved on the payment.
 */
const reverseCommission = async (
  referral: AffiliateReferralDocument,
  payment: AffiliatePayment
): Promise<CommissionStatus> => {
  if (!payment.payoutId) return payment.payoutStatus;

  const paymentQuery = getPaymentQuery(referral.id, payment.paymentId);
  const dueCommission = getDueCommission(payment);

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const transfer = await stripe.transfers.retrieve(payment.payoutId);
    const totalToReverse = transfer.amount - dueCommission;
    const amount = totalToReverse - transfer.amount_reversed;

    if (amount > 0) {
      await stripe.transfers.createReversal(
        transfer.id,
        { amount },
        {
          idempotencyKey: `reversal-${transfer.id}-${totalToReverse}-${payment.payoutAttempts}`,
        }
      );
    }

    const payoutStatus = dueCommission === 0 ? 'canceled' : 'paid';

    await AffiliateReferralModel.updateOne(paymentQuery, {
      $set: { 'payments.$.payoutStatus': payoutStatus },
      $unset: { 'payments.$.failureReason': '' },
    });

    return payoutStatus;
  } catch (error) {
    const { code, message } = error as Partial<Stripe.errors.StripeError>;

    // The request that holds the key saves the outcome
    if (code === IDEMPOTENCY_KEY_IN_USE) return payment.payoutStatus;

    logger.error(
      `Commission reversal failed for referral ${referral.id}, payment ${payment.paymentId}: ${message}`
    );
    await saveStripeFailure(paymentQuery, 'reversal_failed', error);

    return 'reversal_failed';
  }
};

/**
 * Transfers a recorded commission to the affiliate. Never throws: a failure is
 * saved on the payment.
 */
export const payCommission = async ({
  affiliate,
  referral,
  payment,
  isNew,
}: Pick<
  RecordedCommission,
  'affiliate' | 'referral' | 'payment' | 'isNew'
>): Promise<CommissionStatus> => {
  const dueCommission = getDueCommission(payment);

  // An affiliate still in onboarding is paid once their account is active
  if (
    !UNPAID_STATUSES.includes(payment.payoutStatus) ||
    dueCommission <= 0 ||
    affiliate.status !== 'active' ||
    !affiliate.stripeAccountId
  ) {
    return payment.payoutStatus;
  }

  const referralId = String(referral.id);
  const transferGroup = `affiliate-${referralId}-${payment.paymentId}`;

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

    // An earlier attempt may have succeeded without being saved, longer ago
    // than Stripe keeps the idempotency keys
    const existingTransfers = isNew
      ? []
      : (
          await stripe.transfers.list({
            transfer_group: transferGroup,
            limit: 1,
          })
        ).data;

    const transfer =
      existingTransfers[0] ??
      (await stripe.transfers.create(
        {
          amount: dueCommission,
          currency: payment.currency,
          destination: affiliate.stripeAccountId,
          transfer_group: transferGroup,
          metadata: {
            affiliateId: String(affiliate.id),
            referralId,
            paymentId: payment.paymentId,
          },
        },
        {
          idempotencyKey: `${transferGroup}-${dueCommission}-${payment.payoutAttempts}`,
        }
      ));

    const paidReferral = await AffiliateReferralModel.findOneAndUpdate(
      getPaymentQuery(referral.id, payment.paymentId),
      {
        $set: {
          'payments.$.payoutStatus': 'paid',
          'payments.$.payoutId': transfer.id,
        },
        $unset: { 'payments.$.failureReason': '' },
      },
      { returnDocument: 'after' }
    );
    const paidPayment = paidReferral?.payments?.find(
      ({ paymentId }) => paymentId === payment.paymentId
    );

    // Refunded while the transfer was running
    if (
      paidReferral &&
      paidPayment &&
      getDueCommission(paidPayment) < transfer.amount
    ) {
      return reverseCommission(paidReferral, paidPayment);
    }

    return 'paid';
  } catch (error) {
    const { code, message } = error as Partial<Stripe.errors.StripeError>;

    // The request that holds the key saves the outcome
    if (code === IDEMPOTENCY_KEY_IN_USE) return 'pending';

    logger.error(
      `Commission payout failed for affiliate ${affiliate.id}, payment ${payment.paymentId}: ${message}`
    );
    await saveStripeFailure(
      getPaymentQuery(referral.id, payment.paymentId, UNPAID_STATUSES),
      'failed',
      error
    );

    return 'failed';
  }
};

export type RefundedPayment = {
  /** Stripe invoice or payment intent the commission was recorded with. */
  paymentId: string;
  /** Subscription, or payment intent of a one-time purchase. */
  subscriptionId?: string;
  isFirstPayment: boolean;
  /** Total refunded so far, in the smallest currency unit. */
  refundedAmount?: number;
  /** Amount lost in a dispute, in the smallest currency unit. */
  disputedAmount?: number;
};

/** Referral that earned a commission on a payment, with the id it is saved under. */
const findCommission = async ({
  paymentId,
  subscriptionId,
  isFirstPayment,
}: RefundedPayment): Promise<{
  referralId: AffiliateReferralDocument['id'];
  paymentId: string;
} | null> => {
  const referral = await AffiliateReferralModel.findOne({
    'payments.paymentId': paymentId,
  });
  if (referral) return { referralId: referral.id, paymentId };

  if (!isFirstPayment || !subscriptionId) return null;

  // Older referrals do not hold the id of their first payment
  const legacyReferral = await AffiliateReferralModel.findOne({
    subscriptionId,
    conversionStatus: 'converted',
  });
  if (!legacyReferral) return null;

  const affiliate = await getAffiliateById(legacyReferral.affiliateId);
  if (!affiliate) return null;

  await saveLegacyPayment(legacyReferral, affiliate.commissionRate);

  return {
    referralId: legacyReferral.id,
    paymentId: getLegacyPaymentId(legacyReferral),
  };
};

/**
 * Deducts a refund or a lost dispute from the commission of the payment:
 * cancels it when unpaid, takes it back when already transferred.
 */
export const refundCommission = async (
  refundedPayment: RefundedPayment
): Promise<CommissionStatus | null> => {
  const commission = await findCommission(refundedPayment);
  if (!commission) return null;

  const { refundedAmount = 0, disputedAmount = 0 } = refundedPayment;

  const referral = await AffiliateReferralModel.findOneAndUpdate(
    getPaymentQuery(commission.referralId, commission.paymentId),
    // Events can come late or twice: the totals only grow
    {
      $max: {
        'payments.$.refundedAmount': refundedAmount,
        'payments.$.disputedAmount': disputedAmount,
      },
    },
    { returnDocument: 'after' }
  );
  const payment = referral?.payments?.find(
    ({ paymentId }) => paymentId === commission.paymentId
  );
  if (!referral || !payment) return null;

  if (!UNPAID_STATUSES.includes(payment.payoutStatus)) {
    return reverseCommission(referral, payment);
  }

  // A partial refund only lowers the amount of the coming transfer
  if (getDueCommission(payment) > 0) return payment.payoutStatus;

  await AffiliateReferralModel.updateOne(
    getPaymentQuery(referral.id, payment.paymentId, UNPAID_STATUSES),
    { $set: { 'payments.$.payoutStatus': 'canceled' } }
  );

  return 'canceled';
};

const getConvertedReferrals = async (
  affiliate: AffiliateDocument
): Promise<AffiliateReferralDocument[]> =>
  AffiliateReferralModel.find({
    affiliateId: affiliate.id,
    conversionStatus: 'converted',
  });

/** Commissions of an affiliate, latest first. */
export const getAffiliatePayouts = async (
  affiliate: AffiliateDocument
): Promise<AffiliatePayout[]> => {
  const referrals = await getConvertedReferrals(affiliate);

  return referrals
    .flatMap((referral) =>
      getReferralPayments(referral, affiliate.commissionRate).map(
        (payment) => ({
          paymentId: payment.paymentId,
          organizationId: String(referral.referredOrganizationId),
          // A canceled commission keeps its amount, to be recognizable
          commissionAmount:
            getDueCommission(payment) || payment.commissionAmount,
          currency: payment.currency,
          payoutStatus: payment.payoutStatus,
          failureReason: payment.failureReason,
          createdAt: payment.createdAt,
        })
      )
    )
    .sort(
      (payoutA, payoutB) =>
        payoutB.createdAt.getTime() - payoutA.createdAt.getTime()
    );
};

/**
 * Pays the pending and failed commissions of an active affiliate, and takes
 * back again the ones whose reversal failed.
 */
export const payOutstandingCommissions = async (
  affiliate: AffiliateDocument
): Promise<{ paid: number; failed: number }> => {
  const result = { paid: 0, failed: 0 };

  for (const referral of await getConvertedReferrals(affiliate)) {
    await saveLegacyPayment(referral, affiliate.commissionRate);

    const payments = getReferralPayments(referral, affiliate.commissionRate);

    for (const payment of payments) {
      const isReversal = payment.payoutStatus === 'reversal_failed';
      if (!isReversal && !UNPAID_STATUSES.includes(payment.payoutStatus)) {
        continue;
      }

      const status = isReversal
        ? await reverseCommission(referral, payment)
        : await payCommission({ affiliate, referral, payment, isNew: false });

      if (status === 'paid' && !isReversal) result.paid += 1;
      if (status === 'failed' || status === 'reversal_failed') {
        result.failed += 1;
      }
    }
  }

  return result;
};
