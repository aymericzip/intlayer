import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';

type DeleteDictionaryModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
  count?: number;
  dictionaryKeys?: ReactNode;
};

/** Confirms the deletion of one or several dictionaries. */
export const DeleteDictionaryModal: FC<DeleteDictionaryModalProps> = ({
  onClose,
  onConfirm,
  isOpen,
  isDeleting,
  count = 1,
  dictionaryKeys,
}) => {
  const { confirmButton, description, title } = useIntlayer(
    'delete-dictionary-modal'
  );

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      description={description(count)({ keys: dictionaryKeys || '' })}
      confirmLabel={confirmButton.text.value}
      isDestructive
      isLoading={isDeleting}
    />
  );
};
