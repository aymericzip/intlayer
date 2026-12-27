import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply, FastifyRequest } from 'fastify';

const addKey = vi.fn();
const refreshKey = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@services/projectAccessKey.service', () => ({
  addNewAccessKey: addKey,
  refreshAccessKey: refreshKey,
}));
vi.mock('@services/email.service', () => ({ sendEmail: vi.fn() }));
vi.mock('@services/accessKeyNotification.service', () => ({
  sendAccessKeyNotification: vi.fn(),
}));

const { addNewAccessKey, refreshAccessKey } =
  await import('./projectAccessKey.controller');

/** Session of an access key limited to one environment and one locale. */
const accessKeySession = {
  accessKeyId: 'own-key',
  allowedEnvironmentIds: ['staging'],
  allowedLocales: ['fr'],
};

const createRequest = (session: object, body: object) =>
  ({
    session: {
      user: { id: 'user', email: 'user@example.com' },
      project: { id: 'project', organizationId: 'organization' },
      organization: { id: 'organization' },
      roles: ['admin'],
      permissions: ['project:write'],
      ...session,
    },
    body,
  }) as unknown as FastifyRequest<never>;

const createReply = () => {
  const code = vi.fn().mockReturnThis();
  return { code, status: code, send: vi.fn() };
};

const callAddKey = async (session: object, body: object) => {
  const reply = createReply();
  await addNewAccessKey(
    createRequest(session, { name: 'CI', grants: ['project:write'], ...body }),
    reply as unknown as FastifyReply
  );
  return reply;
};

const callRefreshKey = async (session: object, clientId: string) => {
  const reply = createReply();
  await refreshAccessKey(
    createRequest(session, { clientId }),
    reply as unknown as FastifyReply
  );
  return reply;
};

beforeEach(() => {
  addKey.mockReset().mockResolvedValue({ clientId: 'new-key', grants: [] });
  refreshKey.mockReset().mockResolvedValue({ clientId: 'own-key' });
});

describe('addNewAccessKey from an access key', () => {
  it('gives its own limits to a key requested without limits', async () => {
    await callAddKey(accessKeySession, {});

    expect(addKey.mock.calls[0]?.[0]).toMatchObject({
      allowedEnvironmentIds: ['staging'],
      allowedLocales: ['fr'],
    });
  });

  it('never lets a key limited to some locales write dictionaries', async () => {
    const grants = ['dictionary:read', 'dictionary:write', 'dictionary:admin'];
    const session = { permissions: ['project:write', ...grants] };

    await callAddKey(session, { grants, allowedLocales: ['fr'] });
    expect(addKey.mock.calls[0]?.[0].grants).toEqual(['dictionary:read']);

    await callAddKey(session, { grants });
    expect(addKey.mock.calls[1]?.[0].grants).toEqual(grants);
  });

  it('refuses a key reaching another environment', async () => {
    const reply = await callAddKey(accessKeySession, {
      allowedEnvironmentIds: ['staging', null],
    });

    expect(addKey).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  it('never escapes the IP addresses of the key', async () => {
    const session = {
      ...accessKeySession,
      project: {
        id: 'project',
        oAuth2Access: [
          { clientId: 'own-key', allowedIpAddresses: ['203.0.113.7'] },
        ],
      },
    };

    await callAddKey(session, {});
    expect(addKey.mock.calls[0]?.[0].allowedIpAddresses).toEqual([
      '203.0.113.7',
    ]);

    await callAddKey(session, { allowedIpAddresses: ['0.0.0.0/0'] });
    expect(addKey).toHaveBeenCalledTimes(1);
  });

  it('leaves a browser session unlimited', async () => {
    await callAddKey({}, {});

    expect(addKey.mock.calls[0]?.[0]).toMatchObject({
      allowedEnvironmentIds: null,
      allowedLocales: null,
      allowedIpAddresses: null,
    });
  });
});

describe('refreshAccessKey', () => {
  it('never gives an access key the secret of another key', async () => {
    const reply = await callRefreshKey(accessKeySession, 'wider-key');

    expect(refreshKey).not.toHaveBeenCalled();
    expect(reply.send).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  it('lets an access key rotate itself, and a member any own key', async () => {
    await callRefreshKey(accessKeySession, 'own-key');
    await callRefreshKey({}, 'wider-key');

    expect(refreshKey).toHaveBeenCalledTimes(2);
  });
});
