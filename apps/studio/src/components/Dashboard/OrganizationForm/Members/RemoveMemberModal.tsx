import type {
  OrganizationAPI,
  UpdateOrganizationMembersBody,
} from '@intlayer/backend-contract/organization';
import type { UserAPI } from '@intlayer/backend-contract/user';
import {
  useGetUsers,
  useUpdateOrganizationMembers,
} from '@intlayer/design-system/api';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type RemoveMemberModalProps = {
  organization: OrganizationAPI | undefined | null;
  memberId: UserAPI['id'] | null | undefined;
  isOpen: boolean;
  onClose: () => void;
  onRemove?: () => void;
};

/** Confirms the removal of a member from the organization. */
export const RemoveMemberModal: FC<RemoveMemberModalProps> = ({
  organization,
  memberId,
  onClose,
  onRemove,
  isOpen,
}) => {
  const { mutateAsync: updateOrganizationMembers, isPending: isRemoving } =
    useUpdateOrganizationMembers();
  const { confirmButton, description, title } = useIntlayer(
    'remove-member-modal'
  );
  const { data: usersResponse, isLoading: isLoadingUsers } = useGetUsers({
    ids: organization?.membersIds ?? [],
  });

  const user = usersResponse?.data?.find(
    (user: UserAPI) => String(user.id) === String(memberId)
  );

  const handleRemoveMember = async () => {
    if (!organization) return;
    if (!memberId) return;

    const formattedData: UpdateOrganizationMembersBody = {
      membersIds: organization.membersIds.filter(
        (id) => String(id) !== String(memberId)
      ),
      adminsIds: organization.adminsIds?.filter(
        (id) => String(id) !== String(memberId)
      ),
    };

    await updateOrganizationMembers(formattedData);

    onRemove?.();
  };

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleRemoveMember}
      title={title({
        memberName: user?.name ?? user?.email ?? '…',
      })}
      description={description}
      confirmLabel={confirmButton.text.value}
      isDestructive
      isLoading={isRemoving}
      isConfirmDisabled={isLoadingUsers}
    />
  );
};
