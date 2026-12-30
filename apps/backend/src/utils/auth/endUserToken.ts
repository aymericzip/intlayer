import { logger } from '@logger';
import { fetchPublicHttpUrl } from '@utils/isPublicUrl';
import { isSelfHosted } from '@utils/isSelfHosted';
import {
  createLocalJWKSet,
  decodeJwt,
  errors,
  type JSONWebKeySet,
  type JWTPayload,
  jwtVerify,
} from 'jose';

/** Issuer of end-user tokens, one entry of `database.auth.jwt` (spec §9.7). */
export type EndUserTokenIssuer = {
  /** HTTPS URL of the provider's public keys. */
  jwksURL: string;
  /** Exact `iss` claim. */
  issuer: string;
  /** Exact `aud` claim. */
  audience: string;
};

/** End user proven by a verified token. */
type VerifiedEndUser = {
  /** `sub` claim: the value stored in the `owner` field. */
  subject: string;
  /** Issuer that signed the token. */
  issuer: string;
  /** Every claim, verified with the signature. */
  claims: JWTPayload;
};

/** Why a token was refused; every case answers 401. */
type EndUserTokenRejection =
  /** Not a compact JWT, or too long. */
  | 'malformed'
  /** `iss` matches no configured issuer. */
  | 'unknownIssuer'
  /** Keys never fetched, or older than 24 hours. */
  | 'keysUnavailable'
  /** Signature, algorithm, audience, dates or `sub` refused. */
  | 'invalid';

/** Result of {@link EndUserTokenVerifier.verify}. */
type EndUserTokenVerification =
  | { status: 'verified'; endUser: VerifiedEndUser }
  | { status: 'rejected'; reason: EndUserTokenRejection };

/** Header carrying the end-user token, next to the public token (spec §10.2.8). */
export const END_USER_TOKEN_HEADER = 'x-intlayer-user-token';

/** Asymmetric algorithms only: `none` and `HS*` are refused (spec §9.7). */
const ACCEPTED_ALGORITHMS = ['RS256', 'ES256', 'EdDSA'];
const CLOCK_TOLERANCE_SECONDS = 60;
const TOKEN_MAX_LENGTH = 8 * 1024;
const KEYS_REFRESH_INTERVAL_MS = 10 * 60 * 1000;
/** Shortest delay between two fetches of one key set, failed or not. */
const KEYS_FETCH_MIN_INTERVAL_MS = 60 * 1000;
/** Keys stay valid this long after their last successful fetch. */
const KEYS_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const KEYS_FETCH_TIMEOUT_MS = 5000;
const KEYS_MAX_BYTES = 64 * 1024;

/** Reads a response body, refusing more than `maxBytes`. */
const readLimitedText = async (
  response: Response,
  maxBytes: number
): Promise<string> => {
  const reader = response.body?.getReader();
  if (!reader) return '';

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new Error(`Key set larger than ${maxBytes} bytes`);
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString('utf8');
};

/**
 * Fetches a JWKS document. On Intlayer Cloud the URL must resolve to public
 * addresses (SSRF); self-hosted instances may reach their own network.
 * Redirects are refused, the body is capped and the request times out.
 *
 * @param jwksURL - Key set URL from `database.auth.jwt`.
 */
export const fetchKeySet = async (jwksURL: string): Promise<JSONWebKeySet> => {
  const init: RequestInit = {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(KEYS_FETCH_TIMEOUT_MS),
  };
  const response = isSelfHosted()
    ? await fetch(jwksURL, { ...init, redirect: 'error' })
    : await fetchPublicHttpUrl(jwksURL, init, 0);

  if (!response.ok) {
    throw new Error(`Key set request answered ${response.status}`);
  }

  const keySet: unknown = JSON.parse(
    await readLimitedText(response, KEYS_MAX_BYTES)
  );

  if (
    typeof keySet !== 'object' ||
    keySet === null ||
    !Array.isArray((keySet as JSONWebKeySet).keys)
  ) {
    throw new Error('Key set has no `keys` array');
  }

  return keySet as JSONWebKeySet;
};

/** Cached keys of one JWKS URL. */
type KeySetEntry = {
  verifyKey: ReturnType<typeof createLocalJWKSet> | null;
  /** Last successful fetch, 0 before the first one. */
  fetchedAt: number;
  /** Last fetch attempt, successful or not. */
  attemptedAt: number;
  pendingFetch: Promise<void> | null;
};

/** Dependencies of {@link createEndUserTokenVerifier}, replaced in tests. */
type EndUserTokenVerifierOptions = {
  fetchKeySet?: (jwksURL: string) => Promise<JSONWebKeySet>;
  now?: () => number;
};

/** Verifies end-user tokens against the issuers of a project. */
type EndUserTokenVerifier = {
  /**
   * @param token - Value of the `X-Intlayer-User-Token` header.
   * @param issuers - `database.auth.jwt` of the project.
   */
  verify: (
    token: string,
    issuers: readonly EndUserTokenIssuer[]
  ) => Promise<EndUserTokenVerification>;
};

/**
 * Builds a verifier with its own key cache (spec §9.7):
 *
 * - keys refreshed every 10 minutes in the background;
 * - an unknown `kid` refetches the keys, at most once a minute;
 * - when the provider is unreachable, the last keys stay valid for 24 hours,
 *   then every token is refused (fail closed).
 *
 * @param options - Key fetcher and clock, for tests.
 */
export const createEndUserTokenVerifier = ({
  fetchKeySet: loadKeySet = fetchKeySet,
  now = Date.now,
}: EndUserTokenVerifierOptions = {}): EndUserTokenVerifier => {
  const keySetEntries = new Map<string, KeySetEntry>();

  const refreshKeys = (jwksURL: string, entry: KeySetEntry): Promise<void> => {
    entry.pendingFetch ??= (async () => {
      entry.attemptedAt = now();
      try {
        entry.verifyKey = createLocalJWKSet(await loadKeySet(jwksURL));
        entry.fetchedAt = now();
      } catch (error) {
        // Previous keys stay in use until they are 24 hours old
        logger.warn(
          `End-user token keys unavailable (${new URL(jwksURL).origin}): ${error instanceof Error ? error.message : String(error)}`
        );
      } finally {
        entry.pendingFetch = null;
      }
    })();

    return entry.pendingFetch;
  };

  /**
   * Keys of a JWKS URL, `null` when none is younger than 24 hours.
   *
   * @param unknownKey - The token's `kid` is missing from the cached keys.
   */
  const getVerifyKey = async (
    jwksURL: string,
    unknownKey: boolean
  ): Promise<KeySetEntry['verifyKey']> => {
    let entry = keySetEntries.get(jwksURL);
    if (!entry) {
      entry = {
        verifyKey: null,
        fetchedAt: 0,
        attemptedAt: Number.NEGATIVE_INFINITY,
        pendingFetch: null,
      };
      keySetEntries.set(jwksURL, entry);
    }

    const currentTime = now();
    const canFetch =
      currentTime - entry.attemptedAt >= KEYS_FETCH_MIN_INTERVAL_MS;

    if (!entry.verifyKey || unknownKey) {
      if (canFetch) await refreshKeys(jwksURL, entry);
      else if (entry.pendingFetch) await entry.pendingFetch;
    } else if (
      canFetch &&
      currentTime - entry.fetchedAt >= KEYS_REFRESH_INTERVAL_MS
    ) {
      // Cached keys answer this request; the refresh runs in the background
      void refreshKeys(jwksURL, entry);
    }

    return entry.verifyKey && now() - entry.fetchedAt <= KEYS_MAX_AGE_MS
      ? entry.verifyKey
      : null;
  };

  const verify: EndUserTokenVerifier['verify'] = async (token, issuers) => {
    if (token.length > TOKEN_MAX_LENGTH) {
      return { status: 'rejected', reason: 'malformed' };
    }

    let unverifiedIssuer: unknown;
    try {
      // Only picks the issuer config; every claim is verified below
      unverifiedIssuer = decodeJwt(token).iss;
    } catch {
      return { status: 'rejected', reason: 'malformed' };
    }

    const tokenIssuer = issuers.find(
      (issuer) => issuer.issuer === unverifiedIssuer
    );
    if (!tokenIssuer) return { status: 'rejected', reason: 'unknownIssuer' };

    const verifyWith = async (unknownKey: boolean) => {
      const verifyKey = await getVerifyKey(tokenIssuer.jwksURL, unknownKey);
      if (!verifyKey) return null;

      return jwtVerify(token, verifyKey, {
        algorithms: ACCEPTED_ALGORITHMS,
        issuer: tokenIssuer.issuer,
        audience: tokenIssuer.audience,
        clockTolerance: CLOCK_TOLERANCE_SECONDS,
        currentDate: new Date(now()),
        requiredClaims: ['sub', 'exp'],
      });
    };

    try {
      let result: Awaited<ReturnType<typeof verifyWith>>;
      try {
        result = await verifyWith(false);
      } catch (error) {
        // A rotated key: the provider may publish it since the last fetch
        if (!(error instanceof errors.JWKSNoMatchingKey)) throw error;
        result = await verifyWith(true);
      }

      if (!result) return { status: 'rejected', reason: 'keysUnavailable' };

      const subject = result.payload.sub;
      if (typeof subject !== 'string' || subject.length === 0) {
        return { status: 'rejected', reason: 'invalid' };
      }

      return {
        status: 'verified',
        endUser: {
          subject,
          issuer: tokenIssuer.issuer,
          claims: result.payload,
        },
      };
    } catch {
      return { status: 'rejected', reason: 'invalid' };
    }
  };

  return { verify };
};

/** Verifier shared by the database routes and the analytics. */
export const endUserTokenVerifier = createEndUserTokenVerifier();

/**
 * Reads the end-user token of a request, `undefined` when absent.
 *
 * @param headers - Request headers (Node joins duplicate custom headers).
 */
export const readEndUserToken = (
  headers: Record<string, string | string[] | undefined>
): string | undefined => {
  const value = headers[END_USER_TOKEN_HEADER];

  return typeof value === 'string' && value.length > 0 ? value : undefined;
};
