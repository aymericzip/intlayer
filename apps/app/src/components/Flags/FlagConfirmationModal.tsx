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
  const deletion = action?.type === 'delete' ? action : null;
  const change = action?.type === 'update' ? action : null;

  return (
    <>
      <ConfirmModal
        isOpen={deletion !== null}
        onClose={onClose}
        onConfirm={() => {
          if (!deletion) return;
          deleteFlag.mutate(deletion.flag.key, { onSettled: onClose });
        }}
        title={deleteContent.title}
        confirmLabel={deleteContent.label.value}
        isDestructive
        isLoading={deleteFlag.isPending}
      >
        <p dir="ltr" className="font-mono text-sm">
          {deletion?.flag.key}
        </p>
        <p className="text-sm text-neutral">{deleteContent.description}</p>
      </ConfirmModal>

      <ConfirmModal
        isOpen={change !== null}
        onClose={onClose}
        onConfirm={() => {
          if (!change) return;
          updateFlagValue.mutate(
            { flagKey: change.flag.key, value: change.value },
            { onSettled: onClose }
          );
        }}
        title={production.title}
        confirmLabel={production.confirmLabel.value}
        isLoading={updateFlagValue.isPending}
      >
        {change && (
          <p dir="ltr" className="font-mono text-sm">
            {change.flag.key}: {String(change.flag.value)} →{' '}
            <span className="font-bold">{String(change.value)}</span>
          </p>
        )}
        <p className="text-sm text-neutral">{production.description}</p>
      </ConfirmModal>
    </>
  );
};
