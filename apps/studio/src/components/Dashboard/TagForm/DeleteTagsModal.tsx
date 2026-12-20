import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';

type DeleteTagsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
  count?: number;
};

/** Confirms the deletion of one or several tags. */
export const DeleteTagsModal: FC<DeleteTagsModalProps> = ({
  onClose,
  onConfirm,
  isOpen,
  isDeleting,
  count = 1,
}) => {
  const { confirmButton, description, title } = useIntlayer('delete-tag-modal');

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      description={count > 1 ? description.bulk : description.single}
      confirmLabel={confirmButton.text.value}
      isDestructive
      isLoading={isDeleting}
    />
  );
};
