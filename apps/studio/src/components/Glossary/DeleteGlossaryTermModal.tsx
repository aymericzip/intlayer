import type { GlossaryTermAPI } from '@intlayer/backend-contract/glossary';
import { useDeleteGlossaryTerm } from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type DeleteGlossaryTermModalProps = {
  /** Term to delete; the modal is closed without one. */
  term: GlossaryTermAPI | null;
  onClose: () => void;
};

/** Confirms the deletion of a term added in Studio. */
export const DeleteGlossaryTermModal: FC<DeleteGlossaryTermModalProps> = ({
  term,
  onClose,
}) => {
  const { delete: content } = useIntlayer('glossary-dashboard');
  const deleteGlossaryTerm = useDeleteGlossaryTerm();

  return (
    <ConfirmModal
      isOpen={term !== null}
      onClose={onClose}
      onConfirm={() => {
        if (!term?.id) return;
        deleteGlossaryTerm.mutate(term.id, { onSettled: onClose });
      }}
      title={content.title}
      confirmLabel={content.label.value}
      isDestructive
      isLoading={deleteGlossaryTerm.isPending}
    >
      <p className="text-sm font-medium">
        <bdi>{term?.term}</bdi>
      </p>
      <p className="text-sm text-neutral">{content.description}</p>
    </ConfirmModal>
  );
};
