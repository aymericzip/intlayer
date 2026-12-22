import { useDeleteOrganization, useSession } from '@intlayer/design-system/api';
import { App_Dashboard_Organization_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

type DeleteOrganizationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
};

/** Deletes the current organization, for its admins. */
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
  const { confirmButton, description, title } = useIntlayer(
    'delete-organization-modal'
  );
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
      isConfirmDisabled={!isOrganizationAdmin}
    />
  );
};
