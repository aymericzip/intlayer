'use client';

import {
  type MutationMeta,
  type QueryClient,
  useMutation,
} from '@tanstack/react-query';
import { useDeletedItemAPI } from '../useIntlayerAPI';

/**
 * Undoes recent deletions, with the `undo.id` of their responses.
 *
 * @param meta - Queries to refresh, usually those of the deletion.
 * @param queryClient - Client to use outside of its provider.
 */
export const useRestoreDeletedItems = (
  meta?: Pick<MutationMeta, 'invalidateQueries' | 'resetQueries'>,
  queryClient?: QueryClient
) => {
  const deletedItemAPI = useDeletedItemAPI();

  return useMutation(
    {
      mutationKey: ['deleted-items', 'restore'],
      mutationFn: async (deletedItemIds: string[]) => {
        const results = await Promise.all(
          deletedItemIds.map((deletedItemId) =>
            deletedItemAPI.restoreDeletedItem(deletedItemId)
          )
        );

        // One message for the whole restoration
        return results[0];
      },
      meta: { ...meta, signal: 'deletion_undone' },
    },
    queryClient
  );
};
