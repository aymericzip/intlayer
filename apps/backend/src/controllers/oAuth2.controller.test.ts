import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply, FastifyRequest } from 'fastify';

const findProject = vi.fn();

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@schemas/project.schema', () => ({
  ProjectModel: { findOne: findProject },
}));

const { getOAuth2AccessToken } = await import('./oAuth2.controller');

const requestToken = async (remoteAddress: string) => {
  const token = { accessToken: 'token', client: { id: 'client-id' } };
  const reply = { code: vi.fn().mockReturnThis(), send: vi.fn(), raw: {} };

  await getOAuth2AccessToken(
    {
      headers: {},
      method: 'POST',
      query: {},
      body: {},
      socket: { remoteAddress },
      oauth: { token: async () => token },
    } as unknown as FastifyRequest<never>,
    { ...reply, status: reply.code } as unknown as FastifyReply
  );

  return reply.send.mock.calls[0]?.[0];
};

beforeEach(() => {
  findProject.mockReset().mockResolvedValue({
    oAuth2Access: [
      { clientId: 'client-id', allowedIpAddresses: ['203.0.113.7'] },
    ],
  });
});

describe('getOAuth2AccessToken', () => {
  it('gives the token to an allowed address', async () => {
    expect(await requestToken('203.0.113.7')).toMatchObject({
      success: true,
      data: { accessToken: 'token' },
    });
  });

  it('never sends the token to another address', async () => {
    const response = await requestToken('198.51.100.1');

    expect(response.success).toBe(false);
    expect(JSON.stringify(response)).not.toContain('"token"');
  });

  it('gives the token to every address when the key has no limit', async () => {
    findProject.mockResolvedValue({
      oAuth2Access: [{ clientId: 'client-id' }],
    });

    expect((await requestToken('198.51.100.1')).success).toBe(true);
  });
});
