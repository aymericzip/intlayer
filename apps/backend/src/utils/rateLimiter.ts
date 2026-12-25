import type {
  RateLimitOptions,
  RateLimitPluginOptions,
} from '@fastify/rate-limit';
import type { FastifyRequest } from 'fastify';
import { ErrorHandler } from './errors';
import { getRequestRateLimitKey } from './getRequestClientIp';

// -------------------------------------------------------------
// Create the rate-limiter instances once at module load-time so
// that the hit counters are shared across every incoming request.
// -------------------------------------------------------------

export const ipLimiter: RateLimitOptions = {
  max: 500, // 500 requests
  timeWindow: 60 * 1000, // 1-minute window
  enableDraftSpec: true,
  // CDN connecting IP (not the spoofable X-Forwarded-For), IPv6 grouped by /64
  keyGenerator: getRequestRateLimitKey,
  errorResponseBuilder: (_request: FastifyRequest, context) => {
    // context.ttl is already the remaining time in milliseconds
    const retryAfter = Math.ceil(context.ttl / 1000);
    const errorResponse = ErrorHandler.formatGenericErrorResponse(
      'RATE_LIMIT_EXCEEDED',
      {
        limit: `${context.max} per minute`,
        retryAfter,
      }
    );
    return {
      statusCode: errorResponse.status,
      ...errorResponse,
    };
  },
};

/**
 * Doc chatbot quota for signed-out visitors: 5 questions per client address
 * per day. Keyed on the address rather than on anything the browser holds,
 * so a new private window does not reset it.
 */
export const unauthenticatedChatBotLimiter: RateLimitPluginOptions = {
  max: 5, // 5 requests
  timeWindow: 24 * 60 * 60 * 1000, // 1-day window
  enableDraftSpec: true,
  // Distinct prefix: counters may live in the Redis shared with other limiters
  nameSpace: 'rate-limit-chatbot-unauthenticated-',
  // A store outage (Redis down) must not take the chatbot down with it
  skipOnError: true,
  // Skip rate limiting if user is authenticated (allowList returns true to skip)
  allowList: (request: FastifyRequest) => {
    return Boolean(request.session?.user);
  },
  // CDN connecting IP (not the spoofable X-Forwarded-For), IPv6 grouped by /64
  keyGenerator: getRequestRateLimitKey,
  errorResponseBuilder: (_request: FastifyRequest, context) => {
    // context.ttl is already the remaining time in milliseconds
    const retryAfter = Math.ceil(context.ttl / 1000);
    const errorResponse = ErrorHandler.formatGenericErrorResponse(
      'RATE_LIMIT_EXCEEDED_UNAUTHENTICATED',
      {
        limit: `${context.max} per day`,
        retryAfter,
      }
    );
    return {
      statusCode: errorResponse.status,
      ...errorResponse,
    };
  },
};

/**
 * Limiter for the public analytics ingestion endpoint. A well-behaved SDK
 * flushes once per ~20s per tab (≈3 requests/minute), so 60/minute leaves
 * generous headroom for bursts (multi-tab, conversions, flush-on-hide) while
 * capping abuse of the unauthenticated endpoint.
 */
export const analyticsIngestLimiter: RateLimitOptions = {
  max: 60, // 60 requests
  timeWindow: 60 * 1000, // 1-minute window
  enableDraftSpec: true,
  // CDN connecting IP (not the spoofable X-Forwarded-For), IPv6 grouped by /64
  keyGenerator: getRequestRateLimitKey,
  errorResponseBuilder: (_request: FastifyRequest, context) => {
    // context.ttl is already the remaining time in milliseconds
    const retryAfter = Math.ceil(context.ttl / 1000);
    const errorResponse = ErrorHandler.formatGenericErrorResponse(
      'RATE_LIMIT_EXCEEDED',
      {
        limit: `${context.max} per minute`,
        retryAfter,
      }
    );
    return {
      statusCode: errorResponse.status,
      ...errorResponse,
    };
  },
};

/** Limiter for the analytics setup check: each one opens a browser. */
export const analyticsSetupCheckLimiter: RateLimitOptions = {
  ...analyticsIngestLimiter,
  max: 5,
};

/**
 * Limiter for public blog comment submissions: each one emails the team, so
 * an IP may post 5 comments per 10 minutes.
 */
export const blogCommentSubmissionLimiter: RateLimitOptions = {
  ...analyticsIngestLimiter,
  max: 5,
  timeWindow: 10 * 60 * 1000, // 10-minute window
  errorResponseBuilder: (_request: FastifyRequest, context) => {
    const retryAfter = Math.ceil(context.ttl / 1000);
    const errorResponse = ErrorHandler.formatGenericErrorResponse(
      'RATE_LIMIT_EXCEEDED',
      {
        limit: `${context.max} per 10 minutes`,
        retryAfter,
      }
    );
    return {
      statusCode: errorResponse.status,
      ...errorResponse,
    };
  },
};
