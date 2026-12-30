import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FastifyReply } from 'fastify';

const { createCliSessionTokenMock } = vi.hoisted(() => ({
  createCliSessionTokenMock: vi.fn(),
}));

vi.mock('@services/cliSessionToken.service', () => ({
  createCliSessionToken: createCliSessionTokenMock,
  revokeCliSessionToken: vi.fn(),
}));
vi.mock('@services/project.service', () => ({ getProjectById: vi.fn() }));
vi.mock('@logger', () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() },
}));

const { createCliSessionTokenHandler } =
  await import('./cliSessionToken.controller');

/** Builds a request carrying a session of the given authentication type. */
const createRequest = (
  authType: 'session' | 'oauth2'
): Parameters<typeof createCliSessionTokenHandler>[0] =>
  ({
    body: { scope: 'project' },
    session: {
      user: { id: '0123456789abcdef01234569', email: 'member@example.org' },
      organization: { id: '0123456789abcdef01234568' },
      project: { id: '0123456789abcdef01234567' },
      authType,
    },
  }) as unknown as Parameters<typeof createCliSessionTokenHandler>[0];

/** Records the status and payload the controller answers with. */
const createReply = () => {
  const reply = {
    statusCode: 200,
    payload: undefined as unknown,
    request: undefined,
    code: vi.fn((statusCode: number) => {
      reply.statusCode = statusCode;
      return reply;
    }),
    status: vi.fn((statusCode: number) => {
      reply.statusCode = statusCode;
      return reply;
    }),
    send: vi.fn((payload: unknown) => {
      reply.payload = payload;
      return reply;
    }),
  };

  return reply;
};

describe('createCliSessionTokenHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createCliSessionTokenMock.mockResolvedValue({
      token: 'clisession_token',
      expiresAt: new Date('2026-12-13T14:00:00.000Z'),
    });
  });

  it('mints a CLI token for a browser session', async () => {
    const reply = createReply();

    await createCliSessionTokenHandler(
      createRequest('session'),
      reply as unknown as FastifyReply
    );

    expect(createCliSessionTokenMock).toHaveBeenCalledExactlyOnceWith(
      '0123456789abcdef01234569',
      '0123456789abcdef01234568',
      '0123456789abcdef01234567',
      'project'
    );
    expect(reply.statusCode).toBe(200);
  });

  it('refuses bearer sessions (access keys and CLI tokens)', async () => {
    const reply = createReply();

    await createCliSessionTokenHandler(
      createRequest('oauth2'),
      reply as unknown as FastifyReply
    );

    expect(createCliSessionTokenMock).not.toHaveBeenCalled();
    expect(reply.statusCode).toBe(403);
  });
});
