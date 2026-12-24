import { afterEach, describe, expect, it, vi } from 'bun:test';
import { logger } from '@logger';
import { deleteOrganizationById } from '@services/organization.service';
import { deleteOrganizationData } from '@services/organizationDeletion.service';
import { countProjects, findProjects } from '@services/project.service';
import type { FastifyReply, FastifyRequest } from 'fastify';
import Stripe from 'stripe';
import {
  deleteOrganization,
  deleteOrganizationByIdAdmin,
} from './organization.controller';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@schemas/session.schema', () => ({ SessionModel: {} }));
vi.mock('@services/email.service', () => ({ sendEmail: vi.fn() }));
vi.mock('@services/session.service', () => ({
  setActiveSessionContext: vi.fn(),
}));
vi.mock('@services/organization.service', () => ({
  deleteOrganizationById: vi.fn(async (id: string) => ({ id })),
  getOrganizationById: vi.fn(async (id: string) => ({ id })),
}));
vi.mock('@services/organizationDeletion.service', () => ({
  deleteOrganizationData: vi.fn(),
}));
vi.mock('@services/project.service', () => ({
  countProjects: vi.fn(async () => 0),
  findProjects: vi.fn(async () => []),
}));
vi.mock('@services/user.service', () => ({}));

/** Exercise the controller with an empty organization and an admin session. */
const requestDeletion = async (subscriptionId?: string) => {
  const request = {
    session: {
      session: { id: 'session' },
      organization: { id: 'organization', plan: { subscriptionId } },
      roles: ['org_admin'],
      user: { id: 'user' },
    },
  } as unknown as FastifyRequest;
  const reply = { code: vi.fn().mockReturnThis(), send: vi.fn() };

  await deleteOrganization(request, reply as unknown as FastifyReply);
  return reply;
};

const mockMissingSubscription = () =>
  vi
    .spyOn(Stripe.resources.Subscriptions.prototype, 'cancel')
    .mockRejectedValue(
      new Stripe.errors.StripeInvalidRequestError({
        code: 'resource_missing',
        message: "No such subscription: 'sub_missing'",
        statusCode: 404,
      })
    );

describe('deleteOrganization', () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(['development', undefined])(
    'deletes and clears the session when the test subscription is missing (NODE_ENV=%s)',
    async (environment) => {
      vi.stubEnv('NODE_ENV', environment);
      vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_example');
      const cancel = mockMissingSubscription();

      const reply = await requestDeletion('sub_missing');

      expect(cancel).toHaveBeenCalledExactlyOnceWith('sub_missing');
      expect(logger.warn).toHaveBeenCalledOnce();
      expect(deleteOrganizationById).toHaveBeenCalledExactlyOnceWith(
        'organization'
      );
      expect(deleteOrganizationData).toHaveBeenCalledExactlyOnceWith(
        'organization'
      );
      expect(reply.send).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    }
  );

  it.each([
    ['production', 'sk_test_example'],
    ['development', 'sk_live_example'],
  ])(
    'blocks deletion on cancellation failure with %s and %s',
    async (environment, key) => {
      vi.stubEnv('NODE_ENV', environment);
      vi.stubEnv('STRIPE_SECRET_KEY', key);
      mockMissingSubscription();

      const reply = await requestDeletion('sub_missing');

      expect(deleteOrganizationById).not.toHaveBeenCalled();
      expect(deleteOrganizationData).not.toHaveBeenCalled();
      expect(reply.send).toHaveBeenCalledWith(
        expect.objectContaining({ success: false })
      );
    }
  );

  it.each([
    ['development', 'sub_missing', true],
    ['production', 'sub_missing', false],
    ['production', undefined, true],
  ] as const)(
    'handles unconfigured Stripe in %s with subscription %s',
    async (environment, subscriptionId, shouldDelete) => {
      vi.stubEnv('NODE_ENV', environment);
      vi.stubEnv('STRIPE_SECRET_KEY', undefined);

      const reply = await requestDeletion(subscriptionId);

      expect(deleteOrganizationById).toHaveBeenCalledTimes(
        shouldDelete ? 1 : 0
      );
      expect(reply.send).toHaveBeenCalledWith(
        expect.objectContaining({ success: shouldDelete })
      );
    }
  );

  it('refuses while the organization has projects', async () => {
    (findProjects as ReturnType<typeof vi.fn>).mockResolvedValueOnce([{}]);

    const reply = await requestDeletion();

    expect(deleteOrganizationById).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });
});

describe('deleteOrganizationByIdAdmin', () => {
  it('refuses while the organization has projects', async () => {
    (countProjects as ReturnType<typeof vi.fn>).mockResolvedValueOnce(1);
    const reply = { code: vi.fn().mockReturnThis(), send: vi.fn() };

    await deleteOrganizationByIdAdmin(
      {
        params: { organizationId: 'organization' },
        session: { roles: ['admin'] },
      } as unknown as Parameters<typeof deleteOrganizationByIdAdmin>[0],
      reply as unknown as FastifyReply
    );

    expect(deleteOrganizationById).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });
});
