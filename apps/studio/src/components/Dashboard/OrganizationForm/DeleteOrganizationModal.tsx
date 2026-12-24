import {
  useDeleteOrganization,
  useGetProjects,
  useSession,
} from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import {
  App_Dashboard_Organization_Path,
  App_Dashboard_Projects_Path,
} from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

type DeleteOrganizationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
};

/**
 * Deletes the current organization, for its admins. Its projects must be
 * deleted first: the remaining ones are listed and block the action.
 */
export const DeleteOrganizationModal: FC<DeleteOrganizationModalProps> = ({
  onClose,
  onDelete,
  isOpen,
}) => {
  const { session, revalidateSession } = useSession();
  const { roles } = session ?? {};
  const isOrganizationAdmin =
    roles?.includes('org_admin') || roles?.includes('admin');

  const { mutate: deleteOrganization, isPending: isDeleting } =
    useDeleteOrganization();
  const { data: projectsResponse, isFetching } = useGetProjects(undefined, {
    enabled: isOpen,
    refetchOnWindowFocus: false,
  });
  const projects = projectsResponse?.data ?? [];
  const { confirmButton, description, title, remainingProjects, goToProjects } =
    useIntlayer('delete-organization-modal');
  const navigate = useLocalizedNavigate();

  const handleDelete = () =>
    deleteOrganization(undefined, {
      onSuccess: async (response) => {
        if (!response.data) return;

        await revalidateSession();
        onDelete?.();
        onClose();
        navigate({ to: App_Dashboard_Organization_Path });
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
      isConfirmDisabled={
        !isOrganizationAdmin || isFetching || projects.length > 0
      }
    >
      {projects.length > 0 && (
        <div className="flex flex-col items-start gap-2 text-sm">
          <p>{remainingProjects}</p>
          <ul className="flex max-w-full list-inside list-disc flex-col gap-1 font-medium">
            {projects.map(({ id, name }) => (
              <li key={id} className="truncate">
                {name}
              </li>
            ))}
          </ul>
          <Link
            to={App_Dashboard_Projects_Path}
            label={goToProjects.value}
            color="text"
            underlined
          >
            {goToProjects}
          </Link>
        </div>
      )}
    </ConfirmModal>
  );
};
