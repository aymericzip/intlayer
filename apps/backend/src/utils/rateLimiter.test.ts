import { afterEach, describe, expect, it, spyOn } from 'bun:test';
import fastifyRateLimit from '@fastify/rate-limit';
import { logger } from '@logger';
import Fastify, { type FastifyInstance } from 'fastify';
import { ipLimiter, sessionReadLimiter } from './rateLimiter';

const CLIENT_HEADERS = {
  'cf-connecting-ip': '198.51.100.4',
  'user-agent': 'test-client',
};

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
});

/** Backend with the global limit lowered to one request. */
const createApp = async (): Promise<FastifyInstance> => {
  app = Fastify();
  await app.register(fastifyRateLimit, { ...ipLimiter, max: 1 });

  app.get('/api/auth/*', async () => ({ ok: true }));
  app.get(
    '/api/auth/get-session',
    { config: { rateLimit: sessionReadLimiter } },
    async () => ({ ok: true })
  );

  return app;
};

describe('rate limiters', () => {
  it('answers 429 and logs which client sends too many requests', async () => {
    const logError = spyOn(logger, 'error').mockImplementation(() => logger);

    try {
      const server = await createApp();
      const request = {
        url: '/api/auth/list-sessions?token=secret',
        headers: CLIENT_HEADERS,
      };

      expect((await server.inject(request)).statusCode).toBe(200);

      const refusedResponse = await server.inject(request);

      expect(refusedResponse.statusCode).toBe(429);
      expect(refusedResponse.json().error).toMatchObject({
        code: 'RATE_LIMIT_EXCEEDED',
        limit: '1 per minute',
        retryAfter: 60,
      });
      // The details of the client stay in the logs
      expect(refusedResponse.body).not.toContain('198.51.100.4');
      expect(logError).toHaveBeenCalledTimes(1);
      expect(logError.mock.calls[0]?.[1] as unknown).toMatchObject({
        client: '198.51.100.4',
        method: 'GET',
        route: '/api/auth/*',
        userAgent: 'test-client',
      });
    } finally {
      logError.mockRestore();
    }
  });

  it('still reads the session of a client past the global limit', async () => {
    const logError = spyOn(logger, 'error').mockImplementation(() => logger);

    try {
      const server = await createApp();
      const request = { url: '/api/auth/ok', headers: CLIENT_HEADERS };

      await server.inject(request);
      expect((await server.inject(request)).statusCode).toBe(429);

      const sessionResponse = await server.inject({
        url: '/api/auth/get-session',
        headers: CLIENT_HEADERS,
      });

      expect(sessionResponse.statusCode).toBe(200);
    } finally {
      logError.mockRestore();
    }
  });
});
