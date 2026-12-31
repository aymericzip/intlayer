import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { useDeleteFlag } from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type DeleteFlagModalProps = {
  /** Flag to delete; `null` closes the modal. */
  flag: Pick<FlagAPI, 'key' | 'kind'> | null;
  onClose: () => void;
};

/** Confirms the deletion of a flag. */
export const DeleteFlagModal: FC<DeleteFlagModalProps> = ({
  flag,
  onClose,
}) => {
  const { delete: content } = useIntlayer('flags-dashboard');
  const deleteFlag = useDeleteFlag();

  return (
    <ConfirmModal
      isOpen={flag !== null}
      onClose={onClose}
      onConfirm={() => {
        if (flag === null) return;
        deleteFlag.mutate(flag.key, { onSettled: onClose });
      }}
      title={content.title}
      confirmLabel={content.label.value}
      isDestructive
      isLoading={deleteFlag.isPending}
    >
      <p dir="ltr" className="font-mono text-sm">
        {flag?.key}
      </p>
      <p className="text-sm text-neutral">
        {flag?.kind === 'content'
          ? content.contentDescription
          : content.description}
      </p>
    </ConfirmModal>
  );
};
