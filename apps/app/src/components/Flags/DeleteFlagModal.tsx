import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { useDeleteFlag } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';

type DeleteFlagModalProps = {
  flagKey: FlagAPI['key'] | null;
  onClose: () => void;
};

/** Confirms deletion of a flag removed from the configuration. */
export const DeleteFlagModal: FC<DeleteFlagModalProps> = ({
  flagKey,
  onClose,
}) => {
  const { delete: content } = useIntlayer('flags-dashboard');
  const deleteFlag = useDeleteFlag();

  return (
    <ConfirmModal
      isOpen={flagKey !== null}
      onClose={onClose}
      onConfirm={() => {
        if (flagKey === null) return;
        deleteFlag.mutate(flagKey, { onSettled: onClose });
      }}
      title={content.title}
      confirmLabel={content.label.value}
      isDestructive
      isLoading={deleteFlag.isPending}
    >
      <p dir="ltr" className="font-mono text-sm">
        {flagKey}
      </p>
      <p className="text-sm text-neutral">{content.description}</p>
    </ConfirmModal>
  );
};
