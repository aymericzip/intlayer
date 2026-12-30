'use client';

import { useConfiguration } from '@editor/index';
import { getOAuthAPI } from '@intlayer/api';
import type { OAuth2Token } from '@intlayer/backend-contract/oAuth2';
import { auth, studio } from '@intlayer/config/built';
import { mergeDefaults, syncBackendURL } from '@intlayer/config/client';
import type { IntlayerConfig } from '@intlayer/types/config';
import { useQuery } from '@tanstack/react-query';
import { useIsAuthFetchEnabled } from '../../providers/DeferredAuthProvider';

export type UseOAuth2Result = {
  /** The OAuth2 token: `undefined` while unfetched, `null` when none was issued. */
  oAuth2AccessToken: OAuth2Token | null | undefined;
};

/**
 * Fetches the OAuth2 client-credentials token for the configured editor client.
 *
 * The query stays disabled when no client credentials are configured, and — under
 * a `DeferredAuthProvider` — until the page has finished loading.
 */
export const useOAuth2 = (
  intlayerConfiguration?: Partial<Pick<IntlayerConfig, 'auth' | 'studio'>>
): UseOAuth2Result => {
  const configuration = useConfiguration();
  const config = mergeDefaults(
    syncBackendURL(intlayerConfiguration ?? {}),
    syncBackendURL(configuration ?? {}),
    { auth, studio }
  ) as IntlayerConfig;

  const intlayerAPI = getOAuthAPI(undefined, config);
  const isAuthFetchEnabled = useIsAuthFetchEnabled();

  const { data } = useQuery({
    queryKey: ['oAuth2AccessToken'],
    queryFn: intlayerAPI.getOAuth2AccessToken,
    // `client_credentials` is a confidential-client grant, so this query only
    // ever runs where a `clientSecret` is legitimately available — never in a
    // browser, since the generated build-time configuration omits it and
    // `@intlayer/config/secrets` resolves to an inert stub there.
    //
    // Held back until after page load when a `DeferredAuthProvider` is mounted
    // (content sites); unconditional everywhere else (the CMS dashboard).
    enabled:
      !!(config.auth?.clientId && config.auth?.clientSecret) &&
      isAuthFetchEnabled,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchInterval: false,
    refetchIntervalInBackground: false,
  });

  const oAuth2AccessToken = data?.data;

  return {
    oAuth2AccessToken,
  };
};
