import { describe, expect, it, vi } from 'bun:test';
import Fastify from 'fastify';

vi.mock('@logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock('@utils/auth/getAuth', () => ({ formatSession: vi.fn() }));
vi.mock('@utils/oAuth2', () => ({
  ACCESS_TOKEN_EXPIRES_IN: 1,
  authenticateOptions: {},
  getAuthModel: () => ({ getAccessToken: vi.fn() }),
}));
vi.mock('@services/oAuth2.service', () => ({
  getOAuth2AccessTokenContext: vi.fn(),
  validateOAuth2AccessToken: vi.fn(),
}));
vi.mock('@services/cliSessionToken.service', () => ({
  isCliSessionToken: () => true,
  getCliSessionTokenContext: async () => {
    throw new Error('Expired token');
  },
}));

const { oAuth2Middleware } = await import('./oAuth2.middleware');

describe('oAuth2Middleware', () => {
  it('never runs the route after a refused token', async () => {
    const app = Fastify();
    const handler = vi.fn(async () => ({ success: true }));

    // Async hooks of the backend (S3 URLs, compression) delay the reply
    app.addHook('onSend', async (_request, _reply, payload) => {
      await Bun.sleep(5);
      return payload;
    });
    app.addHook('preHandler', oAuth2Middleware);
    app.get('/', handler);

    const response = await app.inject({
      url: '/',
      headers: { authorization: 'Bearer clisession_expired' },
    });

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(handler).not.toHaveBeenCalled();
  });
});
