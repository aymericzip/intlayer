import type { SessionAPI } from '@intlayer/backend-contract/session';
import { getAuthAPI, readSessionResult } from '@intlayer/design-system/libs';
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

/**
 * Reads the session from the backend, `null` when the user is signed out.
 *
 * @throws When the backend is unreachable, too slow or in error.
 */
const fetchSession = async (query?: {
  disableCookieCache?: boolean;
}): Promise<SessionAPI | null> => {
  // The prerender is SSR without cookies, so there is never a session to
  // fetch — and at image-build time no backend is listening anyway. Skip the
  // round-trip (and its 5 s timeout) instead of logging a failure per page.
  if (IS_PRERENDERING) return null;

  const intlayerAPI = getAuthAPI();
  const headers = await getSafeHeaders();

  return readSessionResult(
    await intlayerAPI.getSession({
      ...(query ? { query } : {}),
      fetchOptions: {
        headers,
        signal: AbortSignal.timeout(SESSION_FETCH_TIMEOUT_MS),
      },
    })
  );
};

export const sessionQueryOptions = {
  queryKey: ['session'],
  queryFn: () => fetchSession(),
  // Match the design-system `useSession` hook so both subscribers on the
  // ['session'] key agree about freshness. Otherwise beforeLoad and
  // AuthenticationBarrier can disagree about whether to refetch and
  // redirect each other in circles.
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
} as const;

/**
 * Reads the session from the cache, or from the backend.
 *
 * @returns `null` when the user is signed out, `undefined` when the backend did
 * not answer. The unknown session is not cached, so the browser asks again
 * instead of taking the user for signed out.
 */
export const readSession = async (
  queryClient: QueryClient
): Promise<SessionAPI | null | undefined> => {
  try {
    return await queryClient.query(sessionQueryOptions);
  } catch (error) {
    console.warn('[auth] The session could not be read:', error);

    const { queryKey } = sessionQueryOptions;
    const cachedSession = queryClient.getQueryData<SessionAPI | null>(queryKey);

    if (cachedSession === undefined) {
      queryClient.removeQueries({ queryKey, exact: true, type: 'inactive' });
    }

    return cachedSession;
  }
};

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
  const cached = queryClient.getQueryData<SessionAPI>(
    sessionQueryOptions.queryKey
  );
  let fresh: SessionAPI | null;

  try {
    fresh = await fetchSession({ disableCookieCache: true });
  } catch (error) {
    console.warn('[auth] The session could not be refreshed:', error);
    return cached ?? null;
  }

  if (!fresh) {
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

  const session = await readSession(queryClient);

  // Unknown session: `AuthenticationBarrier` decides once the browser has it
  if (session === undefined) return;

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
