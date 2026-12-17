import type { FlagAPI } from '@intlayer/backend-contract/flag';
import {
  useDeleteFlag,
  type useUpdateFlagValue,
} from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/Database/ConfirmModal';

/** Only production changes and deletions require confirmation. */
export type PendingFlagAction =
  | {
      type: 'update';
      flag: Pick<FlagAPI, 'key' | 'value'>;
      value: FlagAPI['value'];
    }
  | { type: 'delete'; flag: Pick<FlagAPI, 'key'> };

type FlagConfirmationModalProps = {
  action: PendingFlagAction | null;
  onClose: () => void;
  /** Shared with the list so the row displays the pending value. */
  updateFlagValue: Pick<
    ReturnType<typeof useUpdateFlagValue>,
    'mutate' | 'isPending'
  >;
};

/** Confirms the selected action and closes when its request settles. */
export const FlagConfirmationModal: FC<FlagConfirmationModalProps> = ({
  action,
  onClose,
  updateFlagValue,
}) => {
  const { production, delete: deleteContent } = useIntlayer('flags-dashboard');
  const deleteFlag = useDeleteFlag();
  const isDeletion = action?.type === 'delete';
  const content = isDeletion ? deleteContent : production;

  const confirm = () => {
    if (!action) return;

    if (action.type === 'delete') {
      deleteFlag.mutate(action.flag.key, { onSettled: onClose });
      return;
    }

    updateFlagValue.mutate(
      { flagKey: action.flag.key, value: action.value },
      { onSettled: onClose }
    );
  };

  return (
    <ConfirmModal
      isOpen={action !== null}
      onClose={onClose}
      onConfirm={confirm}
      title={content.title}
      confirmLabel={
        isDeletion ? deleteContent.label.value : production.confirmLabel.value
      }
      isDestructive={isDeletion}
      isLoading={isDeletion ? deleteFlag.isPending : updateFlagValue.isPending}
    >
      <p dir="ltr" className="font-mono text-sm">
        {action?.flag.key}
        {action?.type === 'update' && (
          <>
            : {String(action.flag.value)} →{' '}
            <span className="font-bold">{String(action.value)}</span>
          </>
        )}
      </p>
      <p className="text-sm text-neutral">{content.description}</p>
    </ConfirmModal>
  );
};
