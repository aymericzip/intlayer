import { afterEach, describe, expect, it, spyOn } from 'bun:test';
import fastifyRateLimit from '@fastify/rate-limit';
import { logger } from '@logger';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Session } from '@/types/session.types';
import {
  aiWritingLimiter,
  ipLimiter,
  scanLimiter,
  sessionReadLimiter,
  unauthenticatedChatBotLimiter,
} from './rateLimiter';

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

describe('AI limiters', () => {
  /** Statuses of six AI requests in a row, sent with the session. */
  const sendAIRequests = async (
    session: Partial<Session> | null
  ): Promise<{ chat: number[]; writing: number[] }> => {
    const logError = spyOn(logger, 'error').mockImplementation(() => logger);

    try {
      app = Fastify();
      app.decorateRequest('session', null);
      app.addHook('onRequest', async (request) => {
        request.session = session as Session | null;
      });
      await app.register(fastifyRateLimit, ipLimiter);
      app.post(
        '/autocomplete',
        { config: { rateLimit: aiWritingLimiter } },
        async () => ({ ok: true })
      );
      await app.register(async (scope) => {
        await scope.register(fastifyRateLimit, unauthenticatedChatBotLimiter);
        scope.post('/chat', async () => ({ ok: true }));
      });

      const statuses: { chat: number[]; writing: number[] } = {
        chat: [],
        writing: [],
      };

      for (let index = 0; index < 6; index += 1) {
        for (const [kind, url] of [
          ['chat', '/chat'],
          ['writing', '/autocomplete'],
        ] as const) {
          const response = await app.inject({
            method: 'POST',
            url,
            headers: CLIENT_HEADERS,
          });
          statuses[kind].push(response.statusCode);
        }
      }

      return statuses;
    } finally {
      logError.mockRestore();
    }
  };

  const user = { id: 'user-1' } as unknown as Session['user'];
  const UNLIMITED = Array.from({ length: 6 }, () => 200);
  const LIMITED = [200, 200, 200, 200, 200, 429];

  it('gives the demo account the quota of a signed-out visitor', async () => {
    expect(await sendAIRequests({ user, isDemo: true })).toEqual({
      chat: LIMITED,
      writing: LIMITED,
    });
  });

  it('leaves personal accounts unlimited', async () => {
    expect(await sendAIRequests({ user })).toEqual({
      chat: UNLIMITED,
      writing: UNLIMITED,
    });
  });

  it('limits the chat of signed-out visitors', async () => {
    expect((await sendAIRequests(null)).chat).toEqual(LIMITED);
  });
});

describe('scan limiter', () => {
  /** Number of scans accepted out of 61 in a row, per session. */
  const countAcceptedScans = async (
    sessions: (Partial<Session> | null)[]
  ): Promise<number[]> => {
    const logError = spyOn(logger, 'error').mockImplementation(() => logger);
    let currentSession: Partial<Session> | null = null;

    try {
      app = Fastify();
      app.decorateRequest('session', null);
      app.addHook('onRequest', async (request) => {
        request.session = currentSession as Session | null;
      });
      await app.register(fastifyRateLimit, ipLimiter);
      app.get('/scan', { config: { rateLimit: scanLimiter } }, async () => ({
        ok: true,
      }));

      const acceptedCounts: number[] = [];

      for (const session of sessions) {
        currentSession = session;
        let acceptedCount = 0;

        for (let index = 0; index < 61; index += 1) {
          const { statusCode } = await app.inject({
            url: '/scan',
            headers: CLIENT_HEADERS,
          });
          if (statusCode === 200) acceptedCount += 1;
        }

        acceptedCounts.push(acceptedCount);
      }

      return acceptedCounts;
    } finally {
      logError.mockRestore();
    }
  };

  const user = { id: 'user-1' } as unknown as Session['user'];

  it('lets a visitor past the limit scan once signed in', async () => {
    expect(await countAcceptedScans([null, { user }])).toEqual([10, 60]);
  });

  it('limits the demo account like a visitor', async () => {
    expect(await countAcceptedScans([{ user, isDemo: true }])).toEqual([10]);
  });
});
