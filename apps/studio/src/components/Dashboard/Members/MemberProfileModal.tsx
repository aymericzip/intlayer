import { Avatar } from '@intlayer/design-system/avatar';
import { Badge } from '@intlayer/design-system/badge';
import { Trash2 } from '@intlayer/design-system/icons';
import { LongPressButton } from '@intlayer/design-system/long-press-button';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import {
  type MemberRow,
  type RoleOption,
  RoleSelect,
} from '@intlayer/design-system/studio';
import { useIntlayer } from 'react-intlayer';

type MemberProfileModalProps<Role extends string> = {
  /** Member shown. The modal is closed without one. */
  member?: MemberRow<Role>;
  roleOptions: RoleOption<Role>[];
  /** Whether the viewer can change the role and remove the member. */
  canManage: boolean;
  isCurrentUser: boolean;
  /** Reason the role cannot change (ex: last admin), if any. */
  roleLockReason?: string;
  onRoleChange: (member: MemberRow<Role>, role: Role) => void;
  onRemove: (member: MemberRow<Role>) => void;
  onClose: () => void;
};

/**
 * Profile of a member of the project or organization. Managers also change
 * the role of the member and remove them.
 */
export const MemberProfileModal = <Role extends string>({
  member,
  roleOptions,
  canManage,
  isCurrentUser,
  roleLockReason,
  onRoleChange,
  onRemove,
  onClose,
}: MemberProfileModalProps<Role>) => {
  const { memberColumn, roleColumn, you, removeMember } =
    useIntlayer('member-roles');

  const user = member?.user;
  const name = user?.name || user?.email;
  const role = roleOptions.find(
    (roleOption) => roleOption.value === member?.role
  );

  return (
    <Modal
      isOpen={Boolean(member)}
      onClose={onClose}
      title={memberColumn}
      size="sm"
      padding="md"
      // Holding Enter would remove the member
      isSubmittedOnEnter={false}
    >
      {member && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar
              src={user?.image ?? undefined}
              fullname={name}
              size="xl"
              className="shrink-0"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-lg font-medium">{name}</span>
                {isCurrentUser && (
                  <Badge variant="outline" color="neutral" size="sm">
                    {you}
                  </Badge>
                )}
              </div>
              {user?.email && user.email !== name && (
                <bdi dir="ltr" className="truncate text-sm text-neutral">
                  {user.email}
                </bdi>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium">{roleColumn}</span>
              {canManage ? (
                <RoleSelect
                  value={member.role}
                  roleOptions={roleOptions}
                  disabled={Boolean(roleLockReason)}
                  label={roleColumn.value}
                  onChange={(nextRole) => onRoleChange(member, nextRole)}
                />
              ) : (
                <Badge variant="outline" color="text" size="md">
                  {role?.name ?? member.role}
                </Badge>
              )}
            </div>
            <p className="text-sm text-neutral">{role?.description}</p>
            {canManage && roleLockReason && (
              <p className="text-sm text-neutral">{roleLockReason}</p>
            )}
          </div>

          {canManage && !roleLockReason && (
            <ModalActions className="mt-0">
              <LongPressButton
                label={removeMember.value}
                Icon={Trash2}
                onLongPress={() => {
                  onRemove(member);
                  onClose();
                }}
              >
                {removeMember}
              </LongPressButton>
            </ModalActions>
          )}
        </div>
      )}
    </Modal>
  );
};
