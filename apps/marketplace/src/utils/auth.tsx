import type { SessionAPI } from '@intlayer/backend-contract/session';
import { getAuthAPI, readSessionResult } from '@intlayer/design-system/libs';
import type { QueryClient } from '@tanstack/react-query';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';

const IS_PRERENDERING: boolean =
  typeof process !== 'undefined' && process.env?.TSS_PRERENDERING === 'true';

/**
 * Incoming request headers relayed to the backend during SSR.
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
const fetchSession = async (): Promise<SessionAPI | null> => {
  if (IS_PRERENDERING) return null;

  const intlayerAPI = getAuthAPI();
  const headers = await getSafeHeaders();

  return readSessionResult(
    await intlayerAPI.getSession({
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
