import {
  useGetCIConfig,
  useGetDictionariesIndex,
  useGetOrganizations,
  useGetProjects,
} from '@intlayer/design-system/api';
import { type Query, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

/**
 * Hook to warm up the cache with essential data
 */
export const useHotDataLoading = () => {
  const queryClient = useQueryClient();

  // Ensure dashboard queries stay fresh across client navigations
  // to avoid isPending flashes and loaders between pages
  useEffect(() => {
    const defaults = {
      staleTime: 60 * 1000, // keep data fresh for 1 minute
      // Only what a mutation invalidated while it was not displayed
      refetchOnMount: ({ state }: Query) => state.isInvalidated,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    } as const;

    queryClient.setQueryDefaults(['organizations'], defaults);
    queryClient.setQueryDefaults(['projects'], defaults);
    queryClient.setQueryDefaults(['tags'], defaults);
    queryClient.setQueryDefaults(['dictionaries'], defaults);
    queryClient.setQueryDefaults(['users'], defaults);
  }, [queryClient]);

  // Unconditionally call hooks; their internal enable gating uses session state
  useGetOrganizations();
  useGetProjects();
  // Read by the global search and the translation panel
  useGetDictionariesIndex();
};
