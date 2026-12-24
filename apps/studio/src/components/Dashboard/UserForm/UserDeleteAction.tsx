import { useDeleteUser, useGetUserById } from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { App_Admin_Users_Path } from '@intlayer/design-system/routes';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DangerZoneCard } from '#components/Dashboard/SettingsSectionLayout/SettingsCard';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { PageError } from '#components/PageStates/PageStates';
import { Skeleton } from '#components/Skeleton';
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
  const { deleteSection, userNotFound } = useIntlayer('user-delete-action');

  const user = userResponse?.data;

  const handleDeleteUser = async () => {
    if (!user) return;

    try {
      await deleteUser(user.id);

      navigate({ to: App_Admin_Users_Path });
    } catch {
      // Already toasted by the query provider
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  if (error) {
    return <PageError size="sm" onRetry={() => refetch()} />;
  }

  if (isLoading) return <Skeleton className="h-36 w-full rounded-3xl" />;

  return user ? (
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
    <EmptyState glyph="userOff" title={userNotFound} />
  );
};
