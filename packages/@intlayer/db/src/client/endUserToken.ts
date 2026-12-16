/** Value returned by {@link EndUserAuthOptions.getToken}. */
type TokenValue = string | null | undefined;

/** Options of `createEndUserAuth()` (spec §9.7). */
export type EndUserAuthOptions = {
  /**
   * Returns the JSON Web Token of the signed-in user, issued by the
   * application's authentication provider, or nothing when signed out. Called
   * again once the token expires, and after a 401.
   */
  getToken: () => TokenValue | Promise<TokenValue>;
};

/** A token is renewed this long before its `exp`. */
const EXPIRY_MARGIN_MS = 30_000;

/**
 * Reads the `exp` claim of a JWT, without verifying it: the backend does.
 *
 * @param token - Compact JWT.
 * @returns Expiry in milliseconds, `undefined` when unreadable.
 */
export const readTokenExpiry = (token: string): number | undefined => {
  const encodedPayload = token.split('.')[1];

  if (!encodedPayload || typeof globalThis.atob !== 'function') {
    return undefined;
  }

  try {
    const payload: unknown = JSON.parse(
      globalThis.atob(encodedPayload.replace(/-/g, '+').replace(/_/g, '/'))
    );
    const expiry =
      typeof payload === 'object' && payload !== null
        ? (payload as { exp?: unknown }).exp
        : undefined;

    return typeof expiry === 'number' ? expiry * 1000 : undefined;
  } catch {
    return undefined;
  }
};

/** Cached access to the end-user token. */
export type EndUserTokenProvider = {
  /** Current token, `undefined` when signed out. */
  getToken: () => Promise<string | undefined>;
  /** Forgets the cached token, after a 401. */
  reset: () => void;
};

/**
 * Keeps the end-user token until shortly before its `exp`, so that
 * `getToken` is not called on every request. A token without readable `exp`
 * is never cached. Concurrent calls share one `getToken`.
 *
 * @param options - Options of `createEndUserAuth()`.
 * @param now - Clock, for tests.
 */
export const createEndUserTokenProvider = (
  options: EndUserAuthOptions,
  now: () => number = Date.now
): EndUserTokenProvider => {
  let cachedToken: { token: string; expiresAt: number } | undefined;
  let pendingToken: Promise<string | undefined> | undefined;

  const loadToken = async (): Promise<string | undefined> => {
    try {
      const token = (await options.getToken()) || undefined;
      const expiresAt = token ? readTokenExpiry(token) : undefined;

      cachedToken =
        token && expiresAt !== undefined ? { token, expiresAt } : undefined;

      return token;
    } finally {
      pendingToken = undefined;
    }
  };

  return {
    getToken: () => {
      if (cachedToken && cachedToken.expiresAt - EXPIRY_MARGIN_MS > now()) {
        return Promise.resolve(cachedToken.token);
      }

      pendingToken ??= loadToken();

      return pendingToken;
    },
    reset: () => {
      cachedToken = undefined;
    },
  };
};
