import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { AffiliateDocument } from '@/types/affiliate.types';

type StoredReferral = Record<string, any>;

let referrals: StoredReferral[] = [];
let affiliates: Record<string, any>[] = [];

const createTransfer = vi.fn();
const listTransfers = vi.fn();
const retrieveTransfer = vi.fn();
const createReversal = vi.fn();

const isMatching = (referral: StoredReferral, query: Record<string, any>) =>
  Object.entries(query).every(([key, condition]) => {
    if (key === 'payments.0') return referral.payments.length === 0;
    if (key === 'payments.paymentId' && typeof condition === 'string') {
      return referral.payments.some(
        (payment: StoredReferral) => payment.paymentId === condition
      );
    }
    if (key === 'payments.paymentId') {
      return !referral.payments.some(
        (payment: StoredReferral) => payment.paymentId === condition.$ne
      );
    }
    if (key === 'payments') {
      const { paymentId, payoutStatus } = condition.$elemMatch;
      return referral.payments.some(
        (payment: StoredReferral) =>
          payment.paymentId === paymentId &&
          (!payoutStatus || payoutStatus.$in.includes(payment.payoutStatus))
      );
    }
    return referral[key === '_id' ? 'id' : key] === condition;
  });

/** Applies the update operators used by the services. */
const applyUpdate = (
  query: Record<string, any>,
  { $set = {}, $unset = {}, $inc = {}, $max = {}, $push }: Record<string, any>
) => {
  const referral = referrals.find((stored) => isMatching(stored, query));
  if (!referral) return null;

  const payment = referral.payments.find(
    (stored: StoredReferral) =>
      stored.paymentId === query.payments?.$elemMatch.paymentId
  );
  const resolve = (path: string): [StoredReferral, string] =>
    path.startsWith('payments.$.')
      ? [payment, path.replace('payments.$.', '')]
      : [referral, path];

  for (const [path, value] of Object.entries($set)) {
    const [target, key] = resolve(path);
    target[key] = value;
  }
  for (const path of Object.keys($unset)) {
    const [target, key] = resolve(path);
    target[key] = undefined;
  }
  for (const [path, value] of Object.entries($inc)) {
    const [target, key] = resolve(path);
    target[key] += value as number;
  }
  for (const [path, value] of Object.entries($max)) {
    const [target, key] = resolve(path);
    target[key] = Math.max(target[key] ?? 0, value as number);
  }
  if ($push) {
    referral.payments.push(
      ...($push.payments.$each ?? [$push.payments]).map(
        (pushed: StoredReferral) => ({ ...pushed })
      )
    );
  }
  return referral;
};

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('stripe', () => ({
  default: class {
    transfers = {
      create: createTransfer,
      list: listTransfers,
      retrieve: retrieveTransfer,
      createReversal,
    };
  },
}));
vi.mock('@services/organization.service', () => ({
  getOrganizationById: async () => null,
}));
vi.mock('@schemas/affiliateInvitation.schema', () => ({
  AffiliateInvitationModel: {},
}));
vi.mock('@schemas/affiliate.schema', () => ({
  AffiliateModel: {
    findById: async (id: string) =>
      affiliates.find((affiliate) => affiliate.id === id) ?? null,
    findOne: async ({ referralCode }: { referralCode: string }) =>
      affiliates.find((affiliate) => affiliate.referralCode === referralCode) ??
      null,
  },
  AffiliateReferralModel: {
    findOne: (query: Record<string, any>) => {
      const referral =
        referrals.find((stored) => isMatching(stored, query)) ?? null;
      return Object.assign(Promise.resolve(referral), {
        sort: async () => referral,
      });
    },
    find: async (query: Record<string, any>) =>
      referrals.filter((stored) => isMatching(stored, query)),
    updateOne: async (query: Record<string, any>, update: StoredReferral) =>
      applyUpdate(query, update),
    findOneAndUpdate: async (
      query: Record<string, any>,
      update: StoredReferral,
      { upsert }: { upsert?: boolean } = {}
    ) => {
      if (upsert && !referrals.some((stored) => isMatching(stored, query))) {
        referrals.push({
          id: `referral_${referrals.length}`,
          payments: [],
          payoutStatus: 'pending',
          ...query,
        });
      }
      return applyUpdate(query, update);
    },
  },
}));

const { trackReferral } = await import('./affiliate.service');
const {
  getAffiliatePayouts,
  payCommission,
  payOutstandingCommissions,
  recordCommission,
  refundCommission,
} = await import('./affiliateCommission.service');

const createAffiliate = (code: string, fields: Record<string, any> = {}) => ({
  id: `affiliate_${code}`,
  userId: `user_${code}`,
  referralCode: code,
  status: 'active',
  commissionRate: 20,
  commissionType: 'recurring',
  stripeAccountId: `account_${code}`,
  ...fields,
});

/** Handles the Stripe event of a payment, as the webhook does. */
const receivePayment = async (paymentId: string, isFirstPayment = false) => {
  const commission = await recordCommission({
    organizationId: 'organization',
    paymentId,
    subscriptionId: 'subscription',
    isFirstPayment,
    amount: 5_000,
    currency: 'usd',
  });
  if (commission) await payCommission(commission);
  return commission;
};

const getDestinations = () =>
  createTransfer.mock.calls.map(([transfer]) => transfer.destination);

describe('affiliate commissions', () => {
  beforeEach(() => {
    referrals = [];
    affiliates = [createAffiliate('A'), createAffiliate('B')];
    createTransfer
      .mockReset()
      .mockResolvedValue({ id: 'transfer', amount: 1_000 });
    listTransfers.mockReset().mockResolvedValue({ data: [] });
    createReversal.mockReset().mockResolvedValue({});
    retrieveTransfer.mockReset().mockResolvedValue({
      id: 'transfer',
      amount: 1_000,
      amount_reversed: 0,
    });
  });

  it('pays each renewal of a recurring commission once', async () => {
    await trackReferral('A', 'organization', 'subscription');

    expect(await receivePayment('invoice_1', true)).toMatchObject({
      isConversion: true,
    });
    await receivePayment('invoice_1', true);
    expect(await receivePayment('invoice_2')).toMatchObject({
      isConversion: false,
    });

    expect(createTransfer).toHaveBeenCalledTimes(2);
    expect(createTransfer.mock.calls[0]?.[0]).toMatchObject({
      amount: 1_000,
      currency: 'usd',
    });
  });

  it('pays a one-time commission for the first payment only', async () => {
    affiliates = [createAffiliate('A', { commissionType: 'one_time' })];
    await trackReferral('A', 'organization', 'subscription');
    await receivePayment('invoice_1', true);
    await receivePayment('invoice_2');

    expect(createTransfer).toHaveBeenCalledTimes(1);
  });

  it('keeps a single referral per organization, final once paid', async () => {
    await trackReferral('A', 'organization', 'subscription');
    await trackReferral('B', 'organization', 'subscription');
    await receivePayment('invoice_1', true);
    await trackReferral('A', 'organization', 'subscription');
    await receivePayment('invoice_2');

    expect(referrals).toHaveLength(1);
    expect(getDestinations()).toEqual(['account_B', 'account_B']);
  });

  it('neither tracks nor pays a suspended affiliate', async () => {
    await trackReferral('A', 'organization', 'subscription');
    affiliates[0]!.status = 'suspended';
    affiliates[1]!.status = 'suspended';

    expect(await trackReferral('B', 'organization')).toBeNull();
    expect(await receivePayment('invoice_1', true)).toBeNull();
    expect(createTransfer).not.toHaveBeenCalled();
  });

  it('pays the commissions of the onboarding after the activation', async () => {
    affiliates[0]!.status = 'onboarding';
    await trackReferral('A', 'organization', 'subscription');
    await receivePayment('invoice_1', true);
    expect(createTransfer).not.toHaveBeenCalled();

    affiliates[0]!.status = 'active';
    expect(
      await payOutstandingCommissions(affiliates[0] as AffiliateDocument)
    ).toEqual({ paid: 1, failed: 0 });
  });

  it('saves a refused transfer and retries it with a new key', async () => {
    createTransfer.mockRejectedValueOnce({
      type: 'StripeInvalidRequestError',
      message: 'Insufficient funds',
    });
    await trackReferral('A', 'organization', 'subscription');
    await receivePayment('invoice_1', true);

    const affiliate = affiliates[0] as AffiliateDocument;
    expect(await getAffiliatePayouts(affiliate)).toMatchObject([
      { payoutStatus: 'failed', failureReason: 'Insufficient funds' },
    ]);

    await payOutstandingCommissions(affiliate);
    expect(await getAffiliatePayouts(affiliate)).toMatchObject([
      { payoutStatus: 'paid' },
    ]);

    const [firstKey, secondKey] = createTransfer.mock.calls.map(
      ([, options]) => options.idempotencyKey
    );
    expect(firstKey).not.toBe(secondKey);
  });

  it('does not repeat a transfer whose outcome was lost', async () => {
    createTransfer.mockRejectedValueOnce({ type: 'StripeConnectionError' });
    await trackReferral('A', 'organization', 'subscription');
    await receivePayment('invoice_1', true);

    listTransfers.mockResolvedValue({
      data: [{ id: 'transfer_found', amount: 1_000 }],
    });
    await payOutstandingCommissions(affiliates[0] as AffiliateDocument);

    expect(createTransfer).toHaveBeenCalledTimes(1);
    expect(referrals[0]?.payments[0]).toMatchObject({
      payoutStatus: 'paid',
      payoutId: 'transfer_found',
    });
  });

  it('pays the renewals of an older referral, not its first payment', async () => {
    referrals = [
      {
        id: 'referral_legacy',
        affiliateId: 'affiliate_A',
        referredOrganizationId: 'organization',
        subscriptionId: 'subscription',
        conversionStatus: 'converted',
        commissionAmount: 5_000,
        commissionCurrency: 'usd',
        payoutStatus: 'paid',
        updatedAt: new Date(0),
        payments: [],
      },
    ];

    await receivePayment('invoice_1', true);
    expect(createTransfer).not.toHaveBeenCalled();

    await receivePayment('invoice_2');
    expect(createTransfer).toHaveBeenCalledTimes(1);
    expect(referrals[0]?.payments).toHaveLength(2);
  });

  describe('refunds', () => {
    const refund = (refundedAmount: number, paymentId = 'invoice_1') =>
      refundCommission({
        paymentId,
        subscriptionId: 'subscription',
        isFirstPayment: true,
        refundedAmount,
      });

    it('takes back a paid commission', async () => {
      await trackReferral('A', 'organization', 'subscription');
      await receivePayment('invoice_1', true);

      expect(await refund(5_000)).toBe('canceled');
      expect(createReversal.mock.calls[0]?.slice(0, 2)).toEqual([
        'transfer',
        { amount: 1_000 },
      ]);
    });

    it('takes back only what is missing after a partial refund', async () => {
      await trackReferral('A', 'organization', 'subscription');
      await receivePayment('invoice_1', true);

      expect(await refund(2_500)).toBe('paid');
      retrieveTransfer.mockResolvedValue({
        id: 'transfer',
        amount: 1_000,
        amount_reversed: 500,
      });
      // The same event again, then the rest of the refund
      await refund(2_500);
      expect(await refund(5_000)).toBe('canceled');

      expect(createReversal.mock.calls.map(([, { amount }]) => amount)).toEqual(
        [500, 500]
      );
    });

    it('never pays a commission refunded before its transfer', async () => {
      affiliates[0]!.status = 'onboarding';
      await trackReferral('A', 'organization', 'subscription');
      await receivePayment('invoice_1', true);
      expect(await refund(5_000)).toBe('canceled');

      affiliates[0]!.status = 'active';
      await payOutstandingCommissions(affiliates[0] as AffiliateDocument);
      expect(createTransfer).not.toHaveBeenCalled();
    });

    it('takes back a transfer that ran during the refund', async () => {
      await trackReferral('A', 'organization', 'subscription');
      createTransfer.mockImplementationOnce(async () => {
        await refund(5_000);
        return { id: 'transfer', amount: 1_000 };
      });
      await receivePayment('invoice_1', true);

      expect(createReversal).toHaveBeenCalledTimes(1);
      expect(referrals[0]?.payments[0].payoutStatus).toBe('canceled');
    });

    it('retries a refused reversal, even for a suspended affiliate', async () => {
      await trackReferral('A', 'organization', 'subscription');
      await receivePayment('invoice_1', true);
      createReversal.mockRejectedValueOnce({ message: 'Insufficient funds' });
      expect(await refund(5_000)).toBe('reversal_failed');

      affiliates[0]!.status = 'suspended';
      await payOutstandingCommissions(affiliates[0] as AffiliateDocument);
      expect(referrals[0]?.payments[0].payoutStatus).toBe('canceled');
    });

    it('ignores a payment without commission', async () => {
      expect(await refund(5_000, 'unknown')).toBeNull();
    });
  });
});
