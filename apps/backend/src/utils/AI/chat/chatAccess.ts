import { getDatabaseRequestContext } from '@utils/database/databaseRequest';
import { GenericError } from '@utils/errors';
import { getSessionRoles, hasPermission } from '@utils/permissions';
import type { Project } from '@/types/project.types';
import type { Session } from '@/types/session.types';

/** Evaluate membership on the target project, never on the previously selected one. */
export const canReadProject = (session: Session, project: Project): boolean => {
  if (
    !session.organization ||
    String(project.organizationId) !== String(session.organization.id) ||
    (session.authType === 'oauth2' &&
      String(project.id) !== String(session.project?.id))
  )
    return false;

  const target = { ...session, project };
  return hasPermission(
    getSessionRoles(target),
    'project:read'
  )({
    ...target,
    targetProjects: [project],
    targetProjectIds: [project.id],
  });
};

/** Check the context before using its AI credentials or enabling session tools. */
export const getChatSession = (session: Session | null): Session | null => {
  if (
    !session?.user?.id ||
    !session.authType ||
    !Array.isArray(session.permissions)
  )
    return null;

  if (session.project) {
    if (!canReadProject(session, session.project)) return null;
  } else if (
    session.organization &&
    !hasPermission(
      session.roles,
      'organization:read'
    )({
      ...session,
      targetOrganizations: [session.organization],
    })
  )
    return null;

  if (!session.isDemo) return session;

  return {
    ...session,
    permissions: session.permissions.filter((permission) =>
      permission.endsWith(':read')
    ),
  };
};

/**
 * Session a discussion is recorded for. The demo account is shared by every
 * visitor: its discussions are saved like those of a signed-out visitor.
 */
export const getDiscussionSession = (
  session: Session | null | undefined
): Session | null => (!session || session.isDemo ? null : session);

/**
 * Selects the discussion to update. Its id comes from the client: never match
 * the one of another user. One started signed out is kept after the sign-in.
 */
export const getDiscussionFilter = (
  discussionId: string,
  discussionSession: Session | null
) => {
  const userId = discussionSession?.user?.id;

  return {
    discussionId: String(discussionId),
    userId: userId ? { $in: [userId, null] } : null,
  };
};

/** All environment-bound tools share the API scope, including production as null. */
export const getChatProjectContext = (session: Session) => {
  const context = getDatabaseRequestContext({ session });
  const environmentId = context.scope.environmentId?.toHexString() ?? null;
  // An explicit allowlist also binds an access key created by an administrator.
  if (
    session.allowedEnvironmentIds &&
    !session.allowedEnvironmentIds.includes(environmentId)
  ) {
    throw new GenericError('ENVIRONMENT_NOT_ALLOWED');
  }
  return context;
};
