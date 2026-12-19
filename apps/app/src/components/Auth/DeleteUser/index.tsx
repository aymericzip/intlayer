import { useDeleteUser, useUser } from '@intlayer/design-system/api';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ConfirmModal } from '#components/ConfirmModal/ConfirmModal';
import { DangerZoneCard } from '#components/Dashboard/SettingsSectionLayout/SettingsCard';

/** Danger zone of the profile: deletes the account once its email is typed. */
export const DeleteUser: FC = () => {
  const { dangerZoneTitle, deleteButton, modal } = useIntlayer('delete-user');
  const { mutate: deleteUser, isPending } = useDeleteUser();
  const { logout, user } = useUser();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDelete = () => {
    if (!user?.id) return;

    deleteUser(user.id, {
      onSuccess: () => {
        setIsModalOpen(false);
        logout();
      },
    });
  };

  return (
    <DangerZoneCard
      title={dangerZoneTitle}
      description={modal.description}
      buttonLabel={deleteButton.ariaLabel.value}
      buttonText={deleteButton.text}
      onDelete={() => setIsModalOpen(true)}
    >
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleDelete}
        title={modal.title}
        description={modal.description}
        confirmLabel={modal.confirmButton.value}
        isDestructive
        isLoading={isPending}
        isConfirmDisabled={!user?.email}
        typedConfirmations={[
          {
            expected: user?.email ?? '',
            label: (email) => modal.instruction({ email }),
          },
        ]}
      />
    </DangerZoneCard>
  );
};
