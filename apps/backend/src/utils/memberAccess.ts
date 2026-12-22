import type { Project } from '@/types/project.types';
import type { SessionContext } from '@/types/session.types';

/**
 * Granular access of a member in a project: the environments and locales they
 * are limited to, `null` meaning unrestricted.
 *
 * @param project - The project, if any.
 * @param userId - The member.
 */
export const getMemberAccessConstraints = (
  project: Pick<Project, 'memberAccess'> | null | undefined,
  userId: string | undefined
): Required<
  Pick<SessionContext, 'allowedEnvironmentIds' | 'allowedLocales'>
> => {
  const memberAccess = project?.memberAccess?.find(
    (access) => String(access.userId) === userId
  );

  return {
    allowedEnvironmentIds:
      memberAccess?.allowedEnvironmentIds?.map((environmentId) =>
        environmentId === null ? null : String(environmentId)
      ) ?? null,
    allowedLocales: memberAccess?.allowedLocales ?? null,
  };
};
