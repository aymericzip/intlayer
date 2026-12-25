'use client';

import { useConfiguration } from '@editor/index';
import type { SessionAPI } from '@intlayer/backend-contract/session';
import { studio } from '@intlayer/config/built';
import type { IntlayerConfig } from '@intlayer/types/config';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getAuthAPI, readSessionResult } from '../../libs/auth';
import { useIsAuthFetchEnabled } from '../../providers/DeferredAuthProvider';

const SESSION_REFRESH_INTERVAL = 10 * 60 * 1000;

/** Delay before asking again when the backend did not answer. */
const FAILED_SESSION_RETRY_INTERVAL = 30 * 1000;

export type UseSessionResult = {
  /** The current session: `undefined` while loading or when the backend did not answer, `null` if signed out, otherwise the session. */
  session: SessionAPI | null | undefined;
  /** Refetches the session and returns it (undefined while loading). */
  fetchSession: () => Promise<SessionAPI | null | undefined>;
  /** Alias of `fetchSession` for ergonomics. */
  revalidateSession: () => Promise<SessionAPI | null | undefined>;
  /** Manually set the session cache. */
  setSession: (nextSession: SessionAPI | null) => void;
};

export const useSession = (
  sessionProp?: SessionAPI | null,
  intlayerConfiguration?: IntlayerConfig
): UseSessionResult => {
  const configuration = useConfiguration();
  const config = (intlayerConfiguration ??
    configuration ?? { studio }) as IntlayerConfig;

  const queryClient = useQueryClient();
  const isAuthFetchEnabled = useIsAuthFetchEnabled();

  // Keep TanStack generics internal so they don't leak into the d.ts
  const { data: session, refetch } = useQuery({
    queryKey: ['session'],
    queryFn: async () => {
      const intlayerAPI = getAuthAPI(config);

      // A failure keeps the session in cache instead of signing the user out
      return readSessionResult(await intlayerAPI.getSession({ query: {} }));
    },
    // Session data rarely changes during navigation, so keep it fresh for 5 minutes
    // This prevents unnecessary refetches when navigating between pages
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    // Periodically revalidate so the backend's sliding session-refresh
    // (better-auth `updateAge`) keeps the cookie alive for active users.
    refetchInterval: ({ state }) =>
      state.status === 'error'
        ? FAILED_SESSION_RETRY_INTERVAL
        : SESSION_REFRESH_INTERVAL,
    refetchIntervalInBackground: false,
    refetchOnMount: true,
    // Refetching on focus/reconnect lets a returning user get a fresh,
    // extended session without a manual reload.
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    // Held back until after page load when a `DeferredAuthProvider` is mounted
    // (content sites); unconditional everywhere else (the CMS dashboard).
    enabled: !sessionProp && isAuthFetchEnabled,
  });

  const setSession = (nextSession: SessionAPI | null) => {
    queryClient.setQueryData(['session'], nextSession);
  };

  const fetchSession = async (): Promise<SessionAPI | null | undefined> => {
    const res = await refetch();
    return res.data as SessionAPI | null | undefined;
  };

  const revalidateSession = fetchSession;

  return {
    session,
    fetchSession,
    revalidateSession,
    setSession,
  };
};
