import { useDeleteUser, useGetUserById } from '@intlayer/design-system/api';
import { Loader } from '@intlayer/design-system/loader';
import { App_Admin_Users_Path } from '@intlayer/design-system/routes';
import { toast } from '@intlayer/design-system/toaster';
import { UserX } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { DangerZoneCard } from '#components/Dashboard/SettingsSectionLayout/SettingsCard';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

/** Danger zone of the admin user page: deletes the user after confirmation. */
export const UserDeleteAction: FC<{ userId: string }> = ({ userId }) => {
  const navigate = useLocalizedNavigate();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const {
    data: userResponse,
    isLoading,
    error,
    refetch,
  } = useGetUserById(userId);
  const { mutateAsync: deleteUser, isPending: isDeleting } = useDeleteUser();
  const { errorMessages, deleteSection, successMessages, userNotFound } =
    useIntlayer('user-delete-action');

  const user = userResponse?.data;

  const handleDeleteUser = async () => {
    if (!user) return;

    try {
      await deleteUser(user.id);

      toast({
        title: successMessages.userDeleted.value,
        variant: 'success',
      });

      navigate({ to: App_Admin_Users_Path });
    } catch (deletionError) {
      toast({
        title: errorMessages.deleteError.value,
        description: (deletionError as Error).message,
        variant: 'error',
      });
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  if (error) {
    return (
      <PageError title={errorMessages.loadingError} onRetry={() => refetch()} />
    );
  }

  return (
    <Loader isLoading={isLoading}>
      {user ? (
        <DangerZoneCard
          title={deleteSection.title}
          description={deleteSection.description}
          buttonLabel={deleteSection.button.value}
          buttonText={deleteSection.button}
          onDelete={() => setIsDeleteModalOpen(true)}
        >
          <ConfirmModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onConfirm={handleDeleteUser}
            title={deleteSection.modalTitle}
            description={deleteSection.modalDescription}
            confirmLabel={deleteSection.confirmButton.value}
            isDestructive
            isSensitive
            isLoading={isDeleting}
          >
            <p className="text-sm">
              {deleteSection.userToDelete}{' '}
              <span className="font-semibold">{user.name}</span> ({user.email})
            </p>
          </ConfirmModal>
        </DangerZoneCard>
      ) : (
        <EmptyState Icon={UserX} title={userNotFound} />
      )}
    </Loader>
  );
};
