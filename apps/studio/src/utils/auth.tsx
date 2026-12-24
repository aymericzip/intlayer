import type { SessionAPI } from '@intlayer/backend-contract/session';
import { getAuthAPI } from '@intlayer/design-system/libs';
import type { QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import type { LocalesValues } from 'intlayer';
import {
  type AccessRule,
  getAccessFailure,
  getAccessRedirectionUrl,
} from '#components/Auth/AuthenticationBarrier/accessValidation';
import { IS_PRERENDERING } from '#utils/selfHosted';

interface ValidateAuthProps {
  queryClient: QueryClient;
  pathname: string;
  locale?: LocalesValues;
  accessRules: readonly AccessRule[];
}

/**
 * Incoming request headers relayed to the backend during SSR.
 *
 * Only an allowlist: forwarding everything sends the dashboard's own `Host`
 * (`studio.intlayer.org`) to `back.intlayer.org`, and the edge routes the call
 * back to the dashboard — `getSession` gets a 307, resolves to `null`, and
 * every hard load of a protected page (OAuth / passkey callback, refresh)
 * redirects to the login page.
 */
const FORWARDED_REQUEST_HEADERS = [
  'cookie',
  'user-agent',
  'accept-language',
  'x-forwarded-for',
] as const;

const getSafeHeaders = createIsomorphicFn()
  .server(async () => {
    try {
      const requestHeaders = getRequestHeaders();
      const forwardedHeaders = new Headers();

      for (const headerName of FORWARDED_REQUEST_HEADERS) {
        const headerValue = requestHeaders.get(headerName);

        if (headerValue) forwardedHeaders.set(headerName, headerValue);
      }

      return forwardedHeaders;
    } catch {
      return undefined;
    }
  })
  .client(async () => undefined);

const SESSION_FETCH_TIMEOUT_MS = 5_000;

const safeGetSession = async (query?: {
  disableCookieCache?: boolean;
}): Promise<SessionAPI | null> => {
  // The prerender is SSR without cookies, so there is never a session to
  // fetch — and at image-build time no backend is listening anyway. Skip the
  // round-trip (and its 5 s timeout) instead of logging a failure per page.
  if (IS_PRERENDERING) return null;

  const intlayerAPI = getAuthAPI();
  const headers = await getSafeHeaders();
  try {
    const result = await intlayerAPI.getSession({
      ...(query ? { query } : {}),
      fetchOptions: {
        headers,
        signal: AbortSignal.timeout(SESSION_FETCH_TIMEOUT_MS),
      },
    });
    return (result.data ?? null) as unknown as SessionAPI | null;
  } catch (err) {
    // Backend unreachable, timed out, or upstream aborted: degrade to
    // "no session" so SSR can render (or redirect) instead of 500'ing.
    console.warn('[auth] getSession failed, treating as anonymous:', err);
    return null;
  }
};

export const sessionQueryOptions = {
  queryKey: ['session'],
  queryFn: () => safeGetSession(),
  // Match the design-system `useSession` hook so both subscribers on the
  // ['session'] key agree about freshness. Otherwise beforeLoad and
  // AuthenticationBarrier can disagree about whether to refetch and
  // redirect each other in circles.
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
} as const;

export const deviceSessionsQueryOptions = {
  queryKey: ['deviceSessions'],
  queryFn: async () => {
    const intlayerAPI = getAuthAPI();
    const result = await intlayerAPI.listDeviceSessions();
    return result?.data ?? [];
  },
  staleTime: 60 * 1000,
} as const;

/**
 * Force a backend round-trip that bypasses better-auth's signed cookie
 * cache (5-min TTL). Used when the cached session would cause a wrongful
 * redirect, since `selectProject`/`selectOrganization` write to Mongo
 * directly without refreshing that cookie.
 */
export const refetchFreshSession = async (
  queryClient: QueryClient
): Promise<SessionAPI | null> => {
  const fresh = await safeGetSession({ disableCookieCache: true });

  if (!fresh) {
    const cached = queryClient.getQueryData<SessionAPI>(
      sessionQueryOptions.queryKey
    );
    if (cached?.user) {
      console.warn(
        '[auth] refetchFreshSession returned null, but keeping cached session to avoid wrongful redirect loop',
        cached
      );
      return cached;
    }
  }

  queryClient.setQueryData(sessionQueryOptions.queryKey, fresh);
  return fresh;
};

/** Redirects from a `beforeLoad` when the session breaks an access rule. */
export const validateAuth = async ({
  queryClient,
  pathname,
  locale,
  accessRules,
}: ValidateAuthProps): Promise<void> => {
  if (accessRules.length === 0) return;

  const session = await queryClient.query(sessionQueryOptions);

  if (!getAccessFailure(accessRules, session)) return;

  // Before redirecting, double-check against backend truth: the local
  // cache (or better-auth's cookie cache) may be lagging behind a recent
  // org/project switch.
  const freshSession = await refetchFreshSession(queryClient);
  const failure = getAccessFailure(accessRules, freshSession);

  if (failure) {
    throw redirect({ to: getAccessRedirectionUrl(failure, pathname, locale) });
  }
};
