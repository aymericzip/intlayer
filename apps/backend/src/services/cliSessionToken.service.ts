import { randomBytes } from 'node:crypto';
import type { CliSessionScope } from '@intlayer/backend-contract/cliSessionToken';
import { CliSessionTokenModel } from '@schemas/cliSessionToken.schema';
import { getOrganizationById } from '@services/organization.service';
import { getProjectById } from '@services/project.service';
import { getUserById } from '@services/user.service';
import { findSessionEnvironment } from '@utils/environmentAccess';
import { GenericError } from '@utils/errors';
import { mapOrganizationToAPI } from '@utils/mapper/organization';
import { mapProjectToAPI } from '@utils/mapper/project';
import { mapUserToAPI } from '@utils/mapper/user';
import { getMemberAccessConstraints } from '@utils/memberAccess';
import {
  getCliSessionPermissions,
  getSessionRoles,
  hasPermission,
} from '@utils/permissions';
import { isValidObjectId, type Types } from 'mongoose';
import type { Organization } from '@/types/organization.types';
import type { Project } from '@/types/project.types';
import type { SessionContext, SessionDataApi } from '@/types/session.types';

export const CLI_SESSION_TOKEN_PREFIX = 'clisession_';
const CLI_SESSION_EXPIRES_MS = 14 * 24 * 60 * 60 * 1000; // 2 weeks

export const isCliSessionToken = (token: string): boolean =>
  token.startsWith(CLI_SESSION_TOKEN_PREFIX);

/** Project and environment a request aims at, instead of the selected ones. */
export type CliSessionTarget = {
  projectId?: string;
  environmentId?: string;
};

/**
 * Issues a session token.
 *
 * @param userId - User the token acts as.
 * @param organizationId - Organization selected first.
 * @param projectId - Project selected first.
 * @param scope - What the token reaches.
 */
export const createCliSessionToken = async (
  userId: string | Types.ObjectId,
  organizationId: string,
  projectId: string,
  scope: CliSessionScope = 'user'
): Promise<{ token: string; expiresAt: Date }> => {
  const token = CLI_SESSION_TOKEN_PREFIX + randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + CLI_SESSION_EXPIRES_MS);

  await CliSessionTokenModel.create({
    token,
    userId,
    organizationId,
    projectId,
    scope,
    expiresAt,
  });

  return { token, expiresAt };
};

/** Revokes a session token. */
export const revokeCliSessionToken = async (
  sessionId: string
): Promise<void> => {
  await CliSessionTokenModel.deleteOne({ _id: sessionId });
};

/** Project a request aims at, once checked that the token reaches it. */
const getTargetProject = async (
  projectId: string,
  selected: { organizationId: string; projectId: string | null },
  scope: CliSessionScope
): Promise<Project> => {
  if (!isValidObjectId(projectId)) {
    throw new GenericError('PROJECT_NOT_DEFINED', { projectId });
  }

  const project = await getProjectById(projectId);

  const isInScope =
    scope === 'user' ||
    (scope === 'organization'
      ? String(project.organizationId) === selected.organizationId
      : projectId === selected.projectId);

  if (!isInScope) throw new GenericError('PERMISSION_DENIED');

  return project;
};

/** Checks that the user may open a project they did not select. */
const assertCanReadProject = (
  context: Pick<SessionContext, 'user'> & {
    organization: Organization;
    project: Project;
  }
): void => {
  const canReadProject = hasPermission(
    getSessionRoles(context),
    'project:read'
  )({
    ...context,
    targetProjects: [context.project],
    targetProjectIds: [context.project.id],
  });

  if (!canReadProject) throw new GenericError('PERMISSION_DENIED');
};

/**
 * Resolves the session of a CLI token: its user, and the organization, project
 * and environment it currently selects.
 *
 * @param token - CLI session token.
 * @param target - Project and environment of this request only.
 * @returns The session context, `project` being null when none is selected.
 */
export const getCliSessionTokenContext = async (
  token: string,
  target: CliSessionTarget = {}
): Promise<SessionContext> => {
  if (!isCliSessionToken(token)) {
    throw new GenericError('INVALID_ACCESS_TOKEN');
  }

  const stored = await CliSessionTokenModel.findOne({ token: String(token) });

  if (!stored) {
    throw new GenericError('INVALID_ACCESS_TOKEN');
  }

  if (new Date() > stored.expiresAt) {
    await CliSessionTokenModel.deleteOne({ token: String(token) });
    throw new GenericError('EXPIRED_ACCESS_TOKEN');
  }

  const scope = stored.scope ?? 'user';
  const targetProject = target.projectId
    ? await getTargetProject(target.projectId, stored, scope)
    : null;
  const organizationId = targetProject
    ? String(targetProject.organizationId)
    : stored.organizationId;

  const [user, project, organization] = await Promise.all([
    getUserById(String(stored.userId)),
    targetProject ??
      (stored.projectId ? getProjectById(stored.projectId) : null),
    getOrganizationById(organizationId),
  ]);

  if (!user || !organization) {
    throw new GenericError('INVALID_ACCESS_TOKEN');
  }

  const projectAPI = project ? mapProjectToAPI(project) : null;
  const environments = projectAPI?.environments ?? [];
  const mappedUser = mapUserToAPI(user);
  // A limited token of a platform admin must not open every workspace
  const userAPI =
    scope === 'user' ? mappedUser : { ...mappedUser, role: 'user' as const };

  if (targetProject) {
    assertCanReadProject({
      user: userAPI,
      organization,
      project: targetProject,
    });
  }

  const organizationAPI = mapOrganizationToAPI(organization);
  const accessConstraints = getMemberAccessConstraints(
    project,
    String(stored.userId)
  );
  const requestedEnvironmentId = target.environmentId ?? stored.environmentId;
  const environment =
    findSessionEnvironment(environments, requestedEnvironmentId, {
      ...accessConstraints,
      roles: getSessionRoles({
        user: userAPI,
        project: projectAPI,
        organization: organizationAPI,
      }),
    }) ?? null;

  // The fallback to another environment is only for the stored selection
  if (
    target.environmentId &&
    String(environment?.id) !== target.environmentId
  ) {
    throw new GenericError('ENVIRONMENT_NOT_FOUND', {
      environmentId: target.environmentId,
    });
  }

  return {
    session: {
      id: String(stored._id),
      userId: String(stored.userId),
      expiresAt: stored.expiresAt,
      activeOrganizationId: organizationId,
      activeProjectId: projectAPI ? String(projectAPI.id) : undefined,
      activeEnvironmentId:
        environment && !environment.isDefault ? environment.id : undefined,
      isCliSession: true,
      cliSessionScope: scope,
    } as unknown as SessionDataApi,
    user: userAPI,
    project: projectAPI,
    environment,
    ...accessConstraints,
    organization: organizationAPI,
    permissions: getCliSessionPermissions(scope),
    authType: 'session',
  };
};
