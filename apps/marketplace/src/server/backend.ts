import {
  Backend_Origin,
  Marketplace_Origin,
} from '@intlayer/design-system/routes';
import type { SessionUser } from './types';

/** How long a session lookup is reused, so each request does not ask the backend. */
const SESSION_CACHE_DURATION_MILLISECONDS = 30_000;

/** Bound of the session cache: cleared whole once reached. */
const SESSION_CACHE_MAX_ENTRIES = 1_000;

/** Backend origin (`VITE_BACKEND_URL`), without a trailing slash. */
const getBackendUrl = (): string => Backend_Origin.replace(/\/$/, '');

/** The visitor's credentials, forwarded so the backend acts as them. */
const getCredentialHeaders = (request: Request): Record<string, string> => {
  const headers: Record<string, string> = {};
  const cookie = request.headers.get('cookie');
  const authorization = request.headers.get('authorization');

  if (cookie) headers.cookie = cookie;
  if (authorization) headers.authorization = authorization;

  return headers;
};

type BackendSessionUser = {
  id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: string | null;
  lang?: string;
};

type SessionCacheEntry = {
  user: Promise<SessionUser | null>;
  expiresAt: number;
};

const sessionCache = new Map<string, SessionCacheEntry>();

const fetchSessionUser = async (
  credentialHeaders: Record<string, string>
): Promise<SessionUser | null> => {
  const response = await fetch(`${getBackendUrl()}/api/auth/get-session`, {
    headers: credentialHeaders,
  });

  if (!response.ok) {
    throw new Error(`Session lookup failed (${response.status})`);
  }

  const session = (await response.json()) as {
    user?: BackendSessionUser;
  } | null;
  const user = session?.user;

  if (!user?.id) return null;

  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    image: user.image ?? undefined,
    role: user.role ?? undefined,
    locale: user.lang,
  };
};

/**
 * The signed-in user of a request, read from the backend with the visitor's
 * session cookie (shared across the `intlayer.org` subdomains). `null` when
 * signed out or when the backend cannot be reached.
 */
export const getSessionUser = async (
  request: Request
): Promise<SessionUser | null> => {
  const credentialHeaders = getCredentialHeaders(request);
  const cacheKey = `${credentialHeaders.cookie ?? ''}\n${credentialHeaders.authorization ?? ''}`;

  if (cacheKey === '\n') return null;

  const now = Date.now();
  const cached = sessionCache.get(cacheKey);

  if (cached && cached.expiresAt > now) return cached.user;

  if (sessionCache.size >= SESSION_CACHE_MAX_ENTRIES) sessionCache.clear();

  const user = fetchSessionUser(credentialHeaders).catch(() => {
    // A failed lookup says nothing about the session: ask again next time
    sessionCache.delete(cacheKey);

    return null;
  });
  sessionCache.set(cacheKey, {
    user,
    expiresAt: now + SESSION_CACHE_DURATION_MILLISECONDS,
  });

  return user;
};

/** Word count of the dictionaries the visitor can access. */
export type DictionaryWordCount = {
  /** The requested ids that belong to the visitor's projects */
  dictionaryIds: string[];
  wordCount: number;
};

/**
 * Asks the backend to count the words of dictionaries as the visitor: ids
 * outside their projects are dropped.
 *
 * @throws With the backend's message when the count is refused or fails.
 */
export const countDictionaryWords = async (
  request: Request,
  body: { dictionaryIds: string[]; locale?: string }
): Promise<DictionaryWordCount> => {
  if (body.dictionaryIds.length === 0) {
    return { dictionaryIds: [], wordCount: 0 };
  }

  const response = await fetch(`${getBackendUrl()}/api/dictionary/word-count`, {
    method: 'POST',
    headers: {
      ...getCredentialHeaders(request),
      'content-type': 'application/json',
      // The backend accepts cookie-authenticated writes from first-party
      // origins only (CSRF check): send the marketplace's public one
      origin: Marketplace_Origin,
    },
    body: JSON.stringify(body),
  });

  const result = (await response.json().catch(() => null)) as {
    data?: DictionaryWordCount | null;
    error?: { message?: string; title?: string };
  } | null;

  if (!response.ok || !result?.data) {
    throw new Error(
      result?.error?.message ??
        result?.error?.title ??
        `Dictionary word count failed (${response.status})`
    );
  }

  return result.data;
};
