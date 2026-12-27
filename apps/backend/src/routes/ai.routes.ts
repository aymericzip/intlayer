import {
  askDocQuestion,
  auditContentDeclaration,
  auditContentDeclarationField,
  auditContentDeclarationMetadata,
  auditTag,
  autocomplete,
  chat,
  customQuery,
  getAICredits,
  getAICreditUsage,
  getAIStats,
  getAIUsage,
  getDiscussions,
  translateJSON,
} from '@controllers/ai.controller';
import fastifyRateLimit from '@fastify/rate-limit';
import type { AIOptions } from '@intlayer/ai';
import { aiContract } from '@intlayer/backend-contract/ai';
import { sanitizeClientAIOptions } from '@utils/AI/sanitizeClientAIOptions';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import { ErrorHandler } from '@utils/errors';
import { isSelfHosted } from '@utils/isSelfHosted';
import {
  aiWritingLimiter,
  unauthenticatedChatBotLimiter,
} from '@utils/rateLimiter';
import { getRateLimitRedisClient } from '@utils/redis/connectRedis';
import type { FastifyInstance } from 'fastify';

export const aiRoute = aiContract.prefix;

export const aiRouter = async (fastify: FastifyInstance) => {
  // Runs after body validation, before every AI handler of this scope
  fastify.addHook('preHandler', async (request, reply) => {
    const body = request.body as { aiOptions?: AIOptions } | undefined;

    if (!body?.aiOptions) return;

    const aiOptions = await sanitizeClientAIOptions(body.aiOptions);

    if (aiOptions === null) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'AI_ENDPOINT_NOT_ALLOWED'
      );
    }

    body.aiOptions = aiOptions;
  });

  const writingOptions = { config: { rateLimit: aiWritingLimiter } };

  registerContractRoutes(fastify, aiContract, {
    customQuery: { handler: customQuery, options: writingOptions },
    translateJSON: { handler: translateJSON, options: writingOptions },
    auditContentDeclaration: {
      handler: auditContentDeclaration,
      options: writingOptions,
    },
    auditContentDeclarationField: {
      handler: auditContentDeclarationField,
      options: writingOptions,
    },
    auditContentDeclarationMetadata: {
      handler: auditContentDeclarationMetadata,
      options: writingOptions,
    },
    auditTag: { handler: auditTag, options: writingOptions },
    autocomplete: { handler: autocomplete, options: writingOptions },
    getDiscussions,
    getAIStats,
    // Self-hosted has no credits but still reports its own-key usage
    getAICredits,
    // The daily series only covers billed credits; self-hosted has none
    getAICreditUsage: isSelfHosted() ? null : getAICreditUsage,
    getAIUsage,
    // Registered below, behind the chatbot rate limiter
    ask: null,
    chat: null,
  });

  /**
   * This route number of requests is limited for signed-out and demo visitors.
   * Counters live in Redis when available so the daily quota survives
   * restarts and is shared between instances.
   */
  await fastify.register(fastifyRateLimit, {
    ...unauthenticatedChatBotLimiter,
    redis: getRateLimitRedisClient(),
  });

  registerContractRoutes(fastify, aiContract, {
    customQuery: null,
    translateJSON: null,
    auditContentDeclaration: null,
    auditContentDeclarationField: null,
    auditContentDeclarationMetadata: null,
    auditTag: null,
    autocomplete: null,
    getDiscussions: null,
    getAIStats: null,
    getAICredits: null,
    getAICreditUsage: null,
    getAIUsage: null,
    // The doc assistant relies on the doc embeddings, which self-hosted
    // deployments do not ship (see utils/AI/askDocQuestion).
    ask: isSelfHosted() ? null : askDocQuestion,
    chat,
  });
};
