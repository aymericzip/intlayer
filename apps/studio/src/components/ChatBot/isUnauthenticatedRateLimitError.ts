/**
 * Error code of the backend once a visitor without an account, demo visitors
 * included, exhausts the chatbot quota.
 */
const UNAUTHENTICATED_RATE_LIMIT_CODE = 'RATE_LIMIT_EXCEEDED_UNAUTHENTICATED';

/**
 * Whether a chat request failed because the visitor hit the rate limit.
 * The API client serializes the backend error payload into `Error.message`.
 */
export const isUnauthenticatedRateLimitError = (error: unknown): boolean =>
  error instanceof Error &&
  error.message.includes(UNAUTHENTICATED_RATE_LIMIT_CODE);
