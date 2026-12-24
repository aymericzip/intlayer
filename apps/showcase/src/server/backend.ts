import { getAuditAPI } from '@intlayer/api';
import type {
  AuditEvent,
  DetectedTechnology,
} from '@intlayer/backend-contract/scan';
import { Backend_Origin, Showcase_Root } from '@intlayer/design-system/routes';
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
    user?: { id?: string; name?: string; email?: string };
  } | null;
  const user = session?.user;

  if (!user?.id) return null;

  return { id: String(user.id), name: user.name, email: user.email };
};

/**
 * Whether a request comes from the showcase's own pages. Browsers send
 * `Origin` on every cross-origin fetch: a request without one is a navigation
 * or a same-origin GET.
 */
const isSameOriginRequest = (request: Request): boolean => {
  const origin = request.headers.get('origin');

  if (!origin) return true;

  try {
    const originUrl = new URL(origin);

    return (
      originUrl.host === new URL(request.url).host ||
      originUrl.origin === new URL(Showcase_Root).origin
    );
  } catch {
    return false;
  }
};

/**
 * The signed-in user of a request, read from the backend with the visitor's
 * session cookie (shared across the `intlayer.org` subdomains). `null` when
 * signed out, when the backend cannot be reached, or for a request sent from
 * another origin: another subdomain's page must not act with the cookie
 * (CSRF).
 */
export const getSessionUser = async (
  request: Request
): Promise<SessionUser | null> => {
  if (!isSameOriginRequest(request)) return null;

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

/** Outcome of the backend's i18n scan of a page. */
export type WebsiteAudit = {
  /** i18n score, 0 to 100 */
  score: number;
  /** Status and data of each check, keyed by the check's `type` */
  results: Record<string, Pick<AuditEvent, 'status' | 'data'>>;
  technologies: DetectedTechnology[];
  title?: string;
  description?: string;
  /** Base64 JPEG screenshot taken on the same page load */
  screenshot?: string;
};

/**
 * Runs the backend's i18n scanner (the one of intlayer.org/scanner) on a
 * page as the visitor, with a screenshot.
 *
 * @param signal - Stops the scan, on the backend too.
 * @throws With the backend's message when the scan is refused or fails.
 */
export const auditWebsite = async (
  request: Request,
  websiteUrl: string,
  signal?: AbortSignal
): Promise<WebsiteAudit> => {
  const audit: WebsiteAudit = { score: 0, results: {}, technologies: [] };
  let globalError: string | undefined;

  const auditAPI = getAuditAPI(
    {
      headers: {
        ...getCredentialHeaders(request),
        // The backend accepts cookie-authenticated calls from first-party
        // origins only (CSRF check): send the showcase's public one
        origin: new URL(Showcase_Root).origin,
      },
    },
    { studio: { backendURL: getBackendUrl() } }
  );

  await auditAPI.scanUrl(
    {
      url: websiteUrl,
      screenshot: true,
      onMessage: (event) => {
        if (event.globalError) globalError = event.globalError;
        if (typeof event.score === 'number') audit.score = event.score;
        if (event.type) {
          audit.results[event.type] = {
            status: event.status,
            data: event.data,
          };
        }
        if (event.domainData?.technologies) {
          audit.technologies = event.domainData.technologies;
        }
        if (event.domainData?.title) audit.title = event.domainData.title;
        if (event.domainData?.description) {
          audit.description = event.domainData.description;
        }
        if (event.screenshot) audit.screenshot = event.screenshot;
      },
    },
    { signal }
  );

  if (globalError) throw new Error(globalError);

  return audit;
};
