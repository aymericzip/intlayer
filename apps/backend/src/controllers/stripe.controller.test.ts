import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply, FastifyRequest } from 'fastify';

const cancelStoredSubscription = vi.fn();
const createBillingPortal = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('stripe', () => ({
  default: class {
    billingPortal = { sessions: { create: createBillingPortal } };
  },
}));
vi.mock('@services/subscription.service', () => ({
  cancelSubscription: cancelStoredSubscription,
}));
vi.mock('@services/organization.service', () => ({}));
vi.mock('@services/affiliate.service', () => ({}));
vi.mock('@services/promoCode.service', () => ({}));
vi.mock('@services/email.service', () => ({ sendEmail: vi.fn() }));
vi.mock('@schemas/promoCode.schema', () => ({ PromoCodeModel: {} }));

const { cancelSubscription, createPortalSession } =
  await import('./stripe.controller');

const plan = { type: 'FREE', status: 'active', customerId: 'customer' };

/** Calls a billing controller with the roles and permissions of a member. */
const call = async (
  controller: typeof cancelSubscription,
  role: 'org_user' | 'org_admin'
) => {
  const reply = {
    code: vi.fn().mockReturnThis(),
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  };
  await controller(
    {
      session: {
        user: { id: 'user', email: 'user@example.com', name: 'User' },
        organization: { id: 'organization', name: 'Organization', plan },
        roles: [role],
        permissions: ['organization:read', 'organization:admin'],
      },
    } as unknown as FastifyRequest,
    reply as unknown as FastifyReply
  );
  return reply.send.mock.calls[0]?.[0];
};

describe('billing of an organization', () => {
  beforeEach(() => {
    cancelStoredSubscription.mockReset().mockResolvedValue(plan);
    createBillingPortal
      .mockReset()
      .mockResolvedValue({ url: 'https://billing.example.com' });
  });

  it('is refused to a member who is not an administrator', async () => {
    expect(await call(cancelSubscription, 'org_user')).toMatchObject({
      success: false,
    });
    expect(await call(createPortalSession, 'org_user')).toMatchObject({
      success: false,
    });
    expect(cancelStoredSubscription).not.toHaveBeenCalled();
    expect(createBillingPortal).not.toHaveBeenCalled();
  });

  it('is open to an administrator', async () => {
    expect(await call(cancelSubscription, 'org_admin')).toMatchObject({
      success: true,
    });
    expect(await call(createPortalSession, 'org_admin')).toMatchObject({
      data: { url: 'https://billing.example.com' },
    });
  });
});
