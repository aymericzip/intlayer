import { useDeleteProject } from '@intlayer/design-system/api';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

type DeleteProjectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
};

/** Deletes the current project, then goes back to the project list. */
export const DeleteProjectModal: FC<DeleteProjectModalProps> = ({
  onClose,
  onDelete,
  isOpen,
}) => {
  const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();
  const { confirmButton, description, title } = useIntlayer(
    'delete-project-modal'
  );
  const navigate = useLocalizedNavigate();

  const handleDelete = () =>
    deleteProject(undefined, {
      onSuccess: () => {
        onDelete?.();
        onClose();
        navigate({ to: App_Dashboard_Projects_Path });
      },
    });

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleDelete}
      title={title}
      description={description}
      confirmLabel={confirmButton.text.value}
      isDestructive
      isSensitive
      isLoading={isDeleting}
    />
  );
};
