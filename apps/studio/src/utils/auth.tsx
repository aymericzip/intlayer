import type { SessionAPI } from '@intlayer/backend-contract/session';
import { getAuthAPI } from '@intlayer/design-system/libs';
import {
  App_Auth_SignIn_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import type { QueryClient } from '@tanstack/react-query';
import { redirect } from '@tanstack/react-router';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import {
  getLocalizedUrl,
  getPathWithoutLocale,
  type LocalesValues,
} from 'intlayer';
import { accessValidation } from '#components/Auth/AuthenticationBarrier/accessValidation';
import { IS_PRERENDERING } from '#utils/selfHosted';

interface ValidateAuthProps {
  queryClient: QueryClient;
  pathname: string;
  search: Record<string, unknown>;
  locale?: LocalesValues;
  accessRule: Parameters<typeof accessValidation>[0];
  redirectionRoute?: string;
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
  // AuthenticationBarrierClient can disagree about whether to refetch and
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

const wouldRedirect = (
  accessRule: Parameters<typeof accessValidation>[0],
  session: SessionAPI | null
): boolean => {
  let triggered = false;
  accessValidation(
    accessRule,
    session,
    () => {
      triggered = true;
    },
    '',
    true
  );
  return triggered;
};

export const validateAuth = async ({
  queryClient,
  pathname,
  search,
  locale,
  accessRule,
  redirectionRoute,
}: ValidateAuthProps) => {
  let session = await queryClient.query(sessionQueryOptions);

  // Before redirecting, double-check against backend truth: the local
  // cache (or better-auth's cookie cache) may be lagging behind a recent
  // org/project switch.
  if (wouldRedirect(accessRule, session)) {
    session = await refetchFreshSession(queryClient);
  }

  const redirectUrlSearch =
    typeof search.redirect_url === 'string' ? search.redirect_url : null;

  const pathnameWithoutLocale = locale
    ? getPathWithoutLocale(pathname, [locale])
    : pathname;

  const effectivePathname =
    pathnameWithoutLocale === App_Auth_SignIn_Path
      ? App_Home_Path
      : pathnameWithoutLocale;

  const redirectURL =
    redirectionRoute ??
    redirectUrlSearch ??
    `${App_Auth_SignIn_Path}?redirect_url=${encodeURIComponent(effectivePathname)}`;

  const isAlreadyLocalized = (url: string, loc: string) => {
    return url === `/${loc}` || url.startsWith(`/${loc}/`);
  };

  const localizedRedirectionURL =
    locale && !isAlreadyLocalized(redirectURL, locale)
      ? getLocalizedUrl(redirectURL, locale)
      : redirectURL;

  accessValidation(
    accessRule,
    session,
    (url) => {
      throw redirect({ to: url });
    },
    localizedRedirectionURL,
    true
  );

  return session;
};
