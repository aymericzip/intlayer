import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { User } from '@/types/user.types';

const findAffiliate = vi.fn();
const createStripeAccount = vi.fn();
const invitation = {
  email: 'partner@example.com',
  status: 'pending',
  expiresAt: new Date(Date.now() + 60_000),
  commissionRate: 20,
  commissionType: 'recurring',
};

vi.mock('stripe', () => ({
  default: class {
    accounts = { create: createStripeAccount };
  },
}));
vi.mock('@services/organization.service', () => ({}));
vi.mock('@schemas/affiliate.schema', () => ({
  AffiliateModel: {
    findOne: findAffiliate,
    exists: async () => false,
    create: async (affiliate: object) => affiliate,
  },
  AffiliateReferralModel: {},
}));
vi.mock('@schemas/affiliateInvitation.schema', () => ({
  AffiliateInvitationModel: {
    findOne: async () => ({ ...invitation }),
    findOneAndUpdate: async () => {
      if (invitation.status !== 'pending') return null;
      invitation.status = 'accepted';
      return invitation;
    },
    updateOne: async (_query: object, { status }: { status: string }) => {
      invitation.status = status;
    },
  },
}));

const { acceptAffiliateInvitation } = await import('./affiliate.service');

const accept = () =>
  acceptAffiliateInvitation('token', 'user' as unknown as User['id']);

describe('acceptAffiliateInvitation', () => {
  beforeEach(() => {
    invitation.status = 'pending';
    findAffiliate.mockReset().mockResolvedValue(null);
    createStripeAccount.mockReset().mockResolvedValue({ id: 'account' });
  });

  it('refuses a user who already has an affiliate account', async () => {
    findAffiliate.mockResolvedValue({ id: 'affiliate' });

    await expect(accept()).rejects.toThrow();
    expect(createStripeAccount).not.toHaveBeenCalled();
  });

  it('creates one Stripe account when accepted twice at once', async () => {
    const results = await Promise.allSettled([accept(), accept()]);

    expect(results.map(({ status }) => status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    expect(createStripeAccount).toHaveBeenCalledTimes(1);
  });

  it('leaves the invitation usable when Stripe fails', async () => {
    createStripeAccount.mockRejectedValueOnce(new Error('Stripe is down'));

    expect((await Promise.allSettled([accept()]))[0]?.status).toBe('rejected');
    expect(invitation.status).toBe('pending');
  });
});
