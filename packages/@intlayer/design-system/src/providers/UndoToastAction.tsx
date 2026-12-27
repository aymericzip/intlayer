'use client';

import type { MutationMeta, QueryClient } from '@tanstack/react-query';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useRestoreDeletedItems } from '../api/hooks/deletedItem';
import { ToastAction } from '../components/Toaster/Toast';

type UndoToastActionProps = {
  /** `undo.id` of the responses to the deletions. */
  deletedItemIds: string[];
  /** Meta of the deletion: the same queries are refreshed. */
  meta?: MutationMeta;
  /** The toaster may be rendered outside of the query client provider. */
  queryClient: QueryClient;
};

/** Button of the toast shown after a deletion, which undoes it. */
export const UndoToastAction: FC<UndoToastActionProps> = ({
  deletedItemIds,
  meta,
  queryClient,
}) => {
  const { undo } = useIntlayer('undo-toast-action');
  const { mutate: restoreDeletedItems } = useRestoreDeletedItems(
    {
      invalidateQueries: meta?.invalidateQueries,
      resetQueries: meta?.resetQueries,
    },
    queryClient
  );

  return (
    <ToastAction onClick={() => restoreDeletedItems(deletedItemIds)}>
      {undo}
    </ToastAction>
  );
};
