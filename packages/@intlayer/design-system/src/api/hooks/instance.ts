'use client';

import { useStatusAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/**
 * Connection state of the optional services (Redis, S3) of a self-hosted
 * instance. Disable it on the hosted cloud, which has no such route.
 */
export const useGetInstanceServices = (options?: AppQueryOptions) => {
  const statusAPI = useStatusAPI();

  return useAppQuery({
    queryKey: ['instance', 'services'],
    queryFn: async () => (await statusAPI.getInstanceServices()).data ?? null,
    requireUser: true,
    staleTime: 5 * 60 * 1000,
    // A service can come back while the dashboard stays open
    refetchOnWindowFocus: true,
    ...options,
  });
};
