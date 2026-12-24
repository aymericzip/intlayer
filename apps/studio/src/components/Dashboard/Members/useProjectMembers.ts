import type {
  ProjectMemberRole,
  UpdateProjectMembersBody,
} from '@intlayer/backend-contract/project';
import type { UserAPI } from '@intlayer/backend-contract/user';
import {
  useGetUsers,
  useSession,
  useUpdateProjectMembers,
} from '@intlayer/design-system/api';
import { useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import type { MemberRow, RoleOption } from './MembersTable';

const ROLE_PRIORITY: Record<ProjectMemberRole, number> = {
  admin: 0,
  member: 1,
  reviewer: 2,
};

/** Members of the selected project with their role, and the ways to edit them. */
export const useProjectMembers = () => {
  const { session } = useSession();
  const { organization, project, user: currentUser } = session ?? {};
  const { projectRoles, lastAdmin } = useIntlayer('member-roles');
  const { mutate: updateProjectMembers } = useUpdateProjectMembers();

  const organizationMemberIds = useMemo(
    () => (organization?.membersIds ?? []).map(String),
    [organization?.membersIds]
  );

  // Organization members cover every project member listed here
  const { data: usersResponse, isPending } = useGetUsers(
    { ids: organizationMemberIds },
    { enabled: organizationMemberIds.length > 0 }
  );

  const canManage = Boolean(
    session?.roles.includes('project_admin') ||
    session?.roles.includes('org_admin') ||
    session?.roles.includes('admin')
  );

  const roleOptions: RoleOption<ProjectMemberRole>[] = [
    {
      value: 'admin',
      name: projectRoles.admin.name.value,
      description: projectRoles.admin.description.value,
    },
    {
      value: 'member',
      name: projectRoles.member.name.value,
      description: projectRoles.member.description.value,
    },
    {
      value: 'reviewer',
      name: projectRoles.reviewer.name.value,
      description: projectRoles.reviewer.description.value,
    },
  ];

  const usersById = useMemo(
    () =>
      new Map<string, UserAPI>(
        (usersResponse?.data ?? []).map((user: UserAPI) => [
          String(user.id),
          user,
        ])
      ),
    [usersResponse]
  );

  const members: MemberRow<ProjectMemberRole>[] = useMemo(() => {
    const adminIds = (project?.adminsIds ?? []).map(String);
    const memberIds = (project?.membersIds ?? []).map(String);
    // Reviewers outside the organization (demo accounts) are not managed here
    const reviewerIds = (project?.viewersIds ?? [])
      .map(String)
      .filter(
        (reviewerId) =>
          organizationMemberIds.includes(reviewerId) &&
          !memberIds.includes(reviewerId)
      );

    return [
      ...memberIds.map((memberId): MemberRow<ProjectMemberRole> => ({
        id: memberId,
        user: usersById.get(memberId),
        role: adminIds.includes(memberId) ? 'admin' : 'member',
      })),
      ...reviewerIds.map((reviewerId): MemberRow<ProjectMemberRole> => ({
        id: reviewerId,
        user: usersById.get(reviewerId),
        role: 'reviewer',
      })),
    ]
      .filter((member) => !usersResponse || member.user)
      .sort(
        (memberA, memberB) =>
          ROLE_PRIORITY[memberA.role] - ROLE_PRIORITY[memberB.role] ||
          (memberA.user?.name ?? '').localeCompare(memberB.user?.name ?? '')
      );
  }, [project, organizationMemberIds, usersById, usersResponse]);

  const adminCount = members.filter((member) => member.role === 'admin').length;

  /** Saves the whole member list, every entry with its role. */
  const saveMembers = (
    nextMembers: Pick<MemberRow<ProjectMemberRole>, 'id' | 'role'>[]
  ) =>
    updateProjectMembers({
      membersIds: nextMembers.map((member) => ({
        userId: member.id,
        role: member.role,
      })),
    } satisfies UpdateProjectMembersBody);

  const addMember = (memberId: string, role: ProjectMemberRole) =>
    saveMembers([...members, { id: memberId, role }]);

  const changeRole = (
    changedMember: MemberRow<ProjectMemberRole>,
    role: ProjectMemberRole
  ) => {
    if (role === changedMember.role) return;

    saveMembers(
      members.map((member) =>
        member.id === changedMember.id ? { ...member, role } : member
      )
    );
  };

  const removeMember = (removedMember: MemberRow<ProjectMemberRole>) =>
    saveMembers(members.filter((member) => member.id !== removedMember.id));

  const getRoleLockReason = (member: MemberRow<ProjectMemberRole>) =>
    member.role === 'admin' && adminCount <= 1 ? lastAdmin.value : undefined;

  return {
    members,
    roleOptions,
    canManage,
    currentUserId: currentUser?.id ? String(currentUser.id) : undefined,
    isLoading: organizationMemberIds.length > 0 && isPending,
    organizationMemberIds,
    usersById,
    addMember,
    changeRole,
    removeMember,
    getRoleLockReason,
  };
};
