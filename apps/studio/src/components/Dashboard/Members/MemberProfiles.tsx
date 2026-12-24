import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { setUrlHash } from '#hooks/useUrlHash';
import { AvatarStack } from './AvatarStack';
import { MemberProfileModal } from './MemberProfileModal';
import type { MemberRow, RoleOption } from './MembersTable';
import { useOrganizationMembers } from './useOrganizationMembers';
import { useProjectMembers } from './useProjectMembers';

type MemberProfilesProps<Role extends string> = {
  members: MemberRow<Role>[];
  roleOptions: RoleOption<Role>[];
  canManage: boolean;
  currentUserId?: string;
  getRoleLockReason: (member: MemberRow<Role>) => string | undefined;
  changeRole: (member: MemberRow<Role>, role: Role) => void;
  removeMember: (member: MemberRow<Role>) => void;
};

/** Avatars that open the profile of each member. */
const MemberProfiles = <Role extends string>({
  members,
  roleOptions,
  canManage,
  currentUserId,
  getRoleLockReason,
  changeRole,
  removeMember,
}: MemberProfilesProps<Role>) => {
  const { showAllMembers } = useIntlayer('member-roles');
  const [selectedMemberId, setSelectedMemberId] = useState<string>();
  const selectedMember = members.find(
    (member) => member.id === selectedMemberId
  );

  return (
    <>
      <AvatarStack
        members={members}
        onSelect={setSelectedMemberId}
        onShowAll={() => setUrlHash('members')}
        showAllLabel={showAllMembers.value}
      />
      <MemberProfileModal
        member={selectedMember}
        roleOptions={roleOptions}
        canManage={canManage}
        isCurrentUser={
          Boolean(selectedMember) && selectedMember?.id === currentUserId
        }
        roleLockReason={selectedMember && getRoleLockReason(selectedMember)}
        onRoleChange={changeRole}
        onRemove={removeMember}
        onClose={() => setSelectedMemberId(undefined)}
      />
    </>
  );
};

/** Members of the selected project. */
export const ProjectMemberProfiles: FC = () => (
  <MemberProfiles {...useProjectMembers()} />
);

/** Members of the selected organization. */
export const OrganizationMemberProfiles: FC = () => (
  <MemberProfiles {...useOrganizationMembers()} />
);
