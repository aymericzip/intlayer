import { hasAccessLimits } from '@utils/environmentAccess';
import type { Project } from '@/types/project.types';
import type { Session, SessionContext } from '@/types/session.types';

type AllowedLocales = Session['allowedLocales'];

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

/**
 * Locales an access key reaches: its own, among those of its owner, who may
 * have been limited after creating it.
 *
 * @param keyLocales - Locales of the key, `null` when unrestricted.
 * @param ownerLocales - Locales of the owner in the project.
 * @param ownerRoles - Roles of the owner: the limits of an admin do not apply.
 */
export const getAccessKeyLocales = (
  keyLocales: AllowedLocales,
  ownerLocales: AllowedLocales,
  ownerRoles: Session['roles']
): NonNullable<AllowedLocales> | null => {
  if (!ownerLocales || !hasAccessLimits({ roles: ownerRoles })) {
    return keyLocales ?? null;
  }

  return keyLocales
    ? keyLocales.filter((locale) => ownerLocales.includes(locale))
    : ownerLocales;
};
