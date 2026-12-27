import type {
  OrganizationMemberRole,
  UpdateOrganizationMembersBody,
} from '@intlayer/backend-contract/organization';
import type { UserAPI } from '@intlayer/backend-contract/user';
import {
  useGetUsers,
  useSession,
  useUpdateOrganizationMembers,
} from '@intlayer/design-system/api';
import type { MemberRow, RoleOption } from '@intlayer/design-system/studio';
import { useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';

/**
 * Members of the selected organization with their role, and the ways to edit
 * them.
 */
export const useOrganizationMembers = () => {
  const { session } = useSession();
  const { organization, user: currentUser } = session ?? {};
  const { organizationRoles, lastAdmin } = useIntlayer('member-roles');
  const { mutate: updateOrganizationMembers } = useUpdateOrganizationMembers();

  const membersIds = useMemo(
    () => (organization?.membersIds ?? []).map(String),
    [organization?.membersIds]
  );
  const adminsIds = useMemo(
    () => (organization?.adminsIds ?? []).map(String),
    [organization?.adminsIds]
  );

  const { data: usersResponse, isPending } = useGetUsers(
    { ids: membersIds },
    { enabled: membersIds.length > 0 }
  );

  const canManage = Boolean(
    session?.roles.includes('org_admin') || session?.roles.includes('admin')
  );

  const roleOptions: RoleOption<OrganizationMemberRole>[] = [
    {
      value: 'admin',
      name: organizationRoles.admin.name.value,
      description: organizationRoles.admin.description.value,
    },
    {
      value: 'member',
      name: organizationRoles.member.name.value,
      description: organizationRoles.member.description.value,
    },
  ];

  const members: MemberRow<OrganizationMemberRole>[] = useMemo(() => {
    const usersById = new Map<string, UserAPI>(
      (usersResponse?.data ?? []).map((user: UserAPI) => [
        String(user.id),
        user,
      ])
    );

    return (
      membersIds
        // Once users are loaded, hide ids that no longer resolve to a user
        .filter((memberId) => !usersResponse || usersById.has(memberId))
        .map((memberId): MemberRow<OrganizationMemberRole> => ({
          id: memberId,
          user: usersById.get(memberId),
          role: adminsIds.includes(memberId) ? 'admin' : 'member',
        }))
        // Admins first, then by name
        .sort(
          (memberA, memberB) =>
            Number(memberB.role === 'admin') -
              Number(memberA.role === 'admin') ||
            (memberA.user?.name ?? '').localeCompare(memberB.user?.name ?? '')
        )
    );
  }, [membersIds, adminsIds, usersResponse]);

  const changeRole = (
    member: MemberRow<OrganizationMemberRole>,
    role: OrganizationMemberRole
  ) => {
    if (role === member.role) return;

    updateOrganizationMembers({
      membersIds,
      adminsIds:
        role === 'admin'
          ? [...adminsIds, member.id]
          : adminsIds.filter((adminId) => adminId !== member.id),
    } satisfies UpdateOrganizationMembersBody);
  };

  const removeMember = (member: MemberRow<OrganizationMemberRole>) =>
    updateOrganizationMembers({
      membersIds: membersIds.filter((memberId) => memberId !== member.id),
      adminsIds: adminsIds.filter((adminId) => adminId !== member.id),
    } satisfies UpdateOrganizationMembersBody);

  const getRoleLockReason = (member: MemberRow<OrganizationMemberRole>) =>
    member.role === 'admin' && adminsIds.length <= 1
      ? lastAdmin.value
      : undefined;

  return {
    members,
    roleOptions,
    canManage,
    currentUserId: currentUser?.id ? String(currentUser.id) : undefined,
    isLoading: membersIds.length > 0 && isPending,
    changeRole,
    removeMember,
    getRoleLockReason,
  };
};
