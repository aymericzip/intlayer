import type { OrganizationAPI } from '@/types/organization.types';
import type { ProjectAPI } from '@/types/project.types';
import type { UserAPI } from '@/types/user.types';

type DemoProjectAccessContext<SessionProject> = {
  user: Pick<UserAPI, 'id' | 'role'> | null;
  organization: Pick<OrganizationAPI, 'id' | 'creatorId'> | null;
  project: SessionProject | null;
  /** Creator of the demo organization, `null` when there is no demo. */
  demoAdminId: string | null;
};

/**
 * Makes a super admin an admin of the session project when it belongs to the
 * demo organization. Customer projects are returned untouched.
 *
 * Only the session copy changes: storing the super admins in the project would
 * list them to every demo visitor, and outlive the loss of their role.
 *
 * @returns The project the session should carry.
 */
export const grantDemoProjectAdmin = <
  SessionProject extends Pick<
    ProjectAPI,
    'organizationId' | 'membersIds' | 'adminsIds'
  >,
>({
  user,
  organization,
  project,
  demoAdminId,
}: DemoProjectAccessContext<SessionProject>): SessionProject | null => {
  if (!project || !organization || !demoAdminId || user?.role !== 'admin') {
    return project;
  }

  const isDemoProject =
    String(organization.creatorId) === demoAdminId &&
    String(project.organizationId) === String(organization.id);

  if (!isDemoProject) return project;

  const includeUser = (userIds: UserAPI['id'][] = []): UserAPI['id'][] =>
    userIds.map(String).includes(String(user.id))
      ? userIds
      : [...userIds, user.id];

  return {
    ...project,
    membersIds: includeUser(project.membersIds),
    adminsIds: includeUser(project.adminsIds),
  };
};
