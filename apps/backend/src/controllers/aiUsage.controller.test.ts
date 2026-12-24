import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

const getAIUsageReport = vi.fn(async () => ({ scope: 'project' }));

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@services/aiUsageReport.service', () => ({ getAIUsageReport }));

const { getAIUsage } = await import('./ai.controller');
const { getSessionRoles } = await import('@utils/permissions');

const ORGANIZATION = {
  id: 'organization',
  adminsIds: ['owner'],
  membersIds: ['owner', 'lead', 'member'],
};
const PROJECT = {
  id: 'project',
  organizationId: 'organization',
  adminsIds: ['lead'],
  membersIds: ['lead', 'member'],
};

/** Calls the route as a user and returns the HTTP status it answered. */
const requestUsage = async (
  userId: string,
  query: { scope?: 'project' | 'organization'; days?: string } = {}
): Promise<number> => {
  let status = 200;
  const reply = {
    code: (code: number) => {
      status = code;
      return reply;
    },
    status: (code: number) => {
      status = code;
      return reply;
    },
    send: () => reply,
    header: () => reply,
  };
  const context = {
    user: { id: userId },
    organization: ORGANIZATION,
    project: PROJECT,
  };
  const request = {
    query,
    session: { ...context, roles: getSessionRoles(context as never) },
  };

  await getAIUsage(request as never, reply as unknown as FastifyReply);

  return status;
};

describe('getAIUsage', () => {
  beforeEach(() => {
    getAIUsageReport.mockClear();
  });

  it('reports the project to a member, as a non-admin', async () => {
    expect(await requestUsage('member', { days: '7' })).toBe(200);
    expect(getAIUsageReport).toHaveBeenCalledWith({
      organizationId: 'organization',
      projectId: 'project',
      viewer: { userId: 'member', isAdmin: false },
      dayCount: 7,
    });
  });

  it.each(['lead', 'owner'])('reports it to %s as an admin', async (userId) => {
    expect(await requestUsage(userId)).toBe(200);
    expect(getAIUsageReport).toHaveBeenCalledWith(
      expect.objectContaining({ viewer: { userId, isAdmin: true } })
    );
  });

  it('refuses the project to a user outside of it', async () => {
    expect(await requestUsage('stranger')).toBe(403);
    expect(getAIUsageReport).not.toHaveBeenCalled();
  });

  it('reserves the organization scope to its admins', async () => {
    expect(await requestUsage('lead', { scope: 'organization' })).toBe(403);
    expect(await requestUsage('owner', { scope: 'organization' })).toBe(200);
    expect(getAIUsageReport).toHaveBeenCalledTimes(1);
    expect(getAIUsageReport).toHaveBeenCalledWith(
      expect.not.objectContaining({ projectId: 'project' })
    );
  });
});
