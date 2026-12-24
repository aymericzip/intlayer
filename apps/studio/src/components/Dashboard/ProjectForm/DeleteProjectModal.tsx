import {
  useDeleteProject,
  useGetProjectDeletionImpact,
  useSession,
} from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Loader } from '@intlayer/design-system/loader';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { ProjectDeletionImpactList } from './ProjectDeletionImpactList';

type DeleteProjectModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
};

/**
 * Deletes the current project with all its data, then goes back to the project
 * list. Shows what is lost, and asks for the project name.
 */
export const DeleteProjectModal: FC<DeleteProjectModalProps> = ({
  onClose,
  onDelete,
  isOpen,
}) => {
  const { session } = useSession();
  const projectName = session?.project?.name ?? '';
  const { mutateAsync: deleteProject, isPending: isDeleting } =
    useDeleteProject();
  const {
    data: impactResponse,
    isFetching,
    isError,
    refetch,
  } = useGetProjectDeletionImpact({
    enabled: isOpen && !isDeleting,
    refetchOnWindowFocus: false,
  });
  const { confirmButton, description, title, typeName, impactLoading } =
    useIntlayer('delete-project-modal');
  const navigate = useLocalizedNavigate();
  const impact = isFetching ? undefined : impactResponse?.data;

  const handleDelete = async () => {
    try {
      await deleteProject();
    } catch {
      // The failed request already shows its own toast
      return;
    }

    // The session has no project anymore: this modal may be unmounted
    onDelete?.();
    onClose();
    navigate({ to: App_Dashboard_Projects_Path });
  };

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
      isConfirmDisabled={!impact || !projectName}
      typedConfirmations={[
        { expected: projectName, label: (name) => typeName({ name }) },
      ]}
    >
      {isFetching && (
        <output className="flex items-center gap-2 text-sm">
          <Loader className="size-5" />
          {impactLoading}
        </output>
      )}
      {isError && !isFetching && (
        <PageError size="sm" onRetry={() => refetch()} />
      )}
      {impact && <ProjectDeletionImpactList impact={impact} />}
    </ConfirmModal>
  );
};
