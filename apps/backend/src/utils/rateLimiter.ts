import type {
  RateLimitOptions,
  RateLimitPluginOptions,
} from '@fastify/rate-limit';
import type { FastifyRequest } from 'fastify';
import { ErrorHandler, type ErrorCodes } from './errors';
import { getRequestRateLimitKey } from './getRequestClientIp';

/**
 * Builds the answer of an exceeded limit. The client, route and user agent go
 * to the logs only: they tell which client sends too many requests. The route
 * is its pattern, as a URL may carry a token.
 *
 * @param period - Window of the limit, as shown to the client.
 */
const createErrorResponseBuilder =
  (
    errorCode: ErrorCodes,
    period: string
  ): NonNullable<RateLimitOptions['errorResponseBuilder']> =>
  (request, context) => {
    const errorResponse = ErrorHandler.formatGenericErrorResponse(
      errorCode,
      {
        limit: `${context.max} per ${period}`,
        // context.ttl is already the remaining time in milliseconds
        retryAfter: Math.ceil(context.ttl / 1000),
      },
      undefined,
      {
        client: getRequestRateLimitKey(request),
        method: request.method,
        route: request.routeOptions?.url,
        userAgent: request.headers['user-agent'],
      }
    );

    return {
      statusCode: errorResponse.status,
      ...errorResponse,
    };
  };

// -------------------------------------------------------------
// Create the rate-limiter instances once at module load-time so
// that the hit counters are shared across every incoming request.
// -------------------------------------------------------------

const IP_REQUESTS_PER_MINUTE = 500;

const ONE_MINUTE_MS = 60 * 1000;

const ipErrorBuilder = createErrorResponseBuilder(
  'RATE_LIMIT_EXCEEDED',
  'minute'
);

export const ipLimiter: RateLimitOptions = {
  max: IP_REQUESTS_PER_MINUTE,
  timeWindow: ONE_MINUTE_MS,
  enableDraftSpec: true,
  // CDN connecting IP (not the spoofable X-Forwarded-For), IPv6 grouped by /64
  keyGenerator: getRequestRateLimitKey,
  errorResponseBuilder: ipErrorBuilder,
};

/**
 * Limiter for the session reads, counted apart from the other requests: a busy
 * client must not look signed out. The limit is higher because the servers of
 * the web apps read the sessions of all their visitors from one address.
 */
export const sessionReadLimiter: RateLimitOptions = {
  ...ipLimiter,
  max: 3000, // 3000 requests
};

/** Whether a request comes from someone with an account of their own. */
const hasPersonalAccount = (request: FastifyRequest): boolean =>
  Boolean(request.session?.user) && !request.session?.isDemo;

/** AI requests per day of a client address without a personal account. */
const VISITOR_AI_REQUESTS_PER_DAY = 5;

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const visitorQuotaErrorBuilder = createErrorResponseBuilder(
  'RATE_LIMIT_EXCEEDED_UNAUTHENTICATED',
  'day'
);

/**
 * Chatbot quota for signed-out and demo visitors: 5 questions per client
 * address per day. Keyed on the address rather than on anything the browser
 * holds, so a new private window does not reset it.
 */
export const unauthenticatedChatBotLimiter: RateLimitPluginOptions = {
  max: VISITOR_AI_REQUESTS_PER_DAY,
  timeWindow: ONE_DAY_MS,
  enableDraftSpec: true,
  // Distinct prefix: counters may live in the Redis shared with other limiters
  nameSpace: 'rate-limit-chatbot-unauthenticated-',
  // A store outage (Redis down) must not take the chatbot down with it
  skipOnError: true,
  // Skip rate limiting for personal accounts (allowList returns true to skip)
  allowList: hasPersonalAccount,
  // CDN connecting IP (not the spoofable X-Forwarded-For), IPv6 grouped by /64
  keyGenerator: getRequestRateLimitKey,
  errorResponseBuilder: visitorQuotaErrorBuilder,
};

/**
 * Limiter of the AI writing routes: the usual limit, and the daily quota of a
 * visitor for the demo account, whose AI calls draw from no credits.
 */
export const aiWritingLimiter: RateLimitOptions = {
  ...ipLimiter,
  max: (request) =>
    request.session?.isDemo
      ? VISITOR_AI_REQUESTS_PER_DAY
      : IP_REQUESTS_PER_MINUTE,
  timeWindow: (request) =>
    request.session?.isDemo ? ONE_DAY_MS : ONE_MINUTE_MS,
  // Counted apart: both kinds of clients may share an address
  keyGenerator: (request) =>
    `${request.session?.isDemo ? 'demo-' : ''}${getRequestRateLimitKey(request)}`,
  errorResponseBuilder: (request, context) =>
    request.session?.isDemo
      ? visitorQuotaErrorBuilder(request, context)
      : ipErrorBuilder(request, context),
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
  errorResponseBuilder: createErrorResponseBuilder(
    'RATE_LIMIT_EXCEEDED',
    'minute'
  ),
};

/** Limiter for the analytics setup check: each one opens a browser. */
export const analyticsSetupCheckLimiter: RateLimitOptions = {
  ...analyticsIngestLimiter,
  max: 5,
};

const ONE_HOUR_MS = 60 * ONE_MINUTE_MS;

/** Scans per hour of a client address without a personal account. */
const VISITOR_SCANS_PER_HOUR = 10;

/** Scans per hour of a client address signed in to a personal account. */
const ACCOUNT_SCANS_PER_HOUR = 60;

/**
 * Limiter for the routes starting a website scan: each one opens a headless
 * browser or crawls a third-party site. Counted apart for visitors, so signing
 * in lifts a reached limit.
 */
export const scanLimiter: RateLimitOptions = {
  ...ipLimiter,
  max: (request) =>
    hasPersonalAccount(request)
      ? ACCOUNT_SCANS_PER_HOUR
      : VISITOR_SCANS_PER_HOUR,
  timeWindow: ONE_HOUR_MS,
  keyGenerator: (request) =>
    `${hasPersonalAccount(request) ? '' : 'visitor-'}${getRequestRateLimitKey(request)}`,
  errorResponseBuilder: createErrorResponseBuilder(
    'RATE_LIMIT_EXCEEDED',
    'hour'
  ),
};

/**
 * Limiter for public blog comment submissions: each one emails the team, so
 * an IP may post 5 comments per 10 minutes.
 */
export const blogCommentSubmissionLimiter: RateLimitOptions = {
  ...analyticsIngestLimiter,
  max: 5,
  timeWindow: 10 * 60 * 1000, // 10-minute window
  errorResponseBuilder: createErrorResponseBuilder(
    'RATE_LIMIT_EXCEEDED',
    '10 minutes'
  ),
};
