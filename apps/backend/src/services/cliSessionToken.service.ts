import { randomBytes } from 'node:crypto';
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
import { getSessionRoles } from '@utils/permissions';
import type { Types } from 'mongoose';
import type { SessionContext, SessionDataApi } from '@/types/session.types';

export const CLI_SESSION_TOKEN_PREFIX = 'clisession_';
const CLI_SESSION_EXPIRES_MS = 2 * 60 * 60 * 1000; // 2 hours

export const isCliSessionToken = (token: string): boolean =>
  token.startsWith(CLI_SESSION_TOKEN_PREFIX);

export const createCliSessionToken = async (
  userId: string | Types.ObjectId,
  organizationId: string,
  projectId: string
): Promise<{ token: string; expiresAt: Date }> => {
  const token = CLI_SESSION_TOKEN_PREFIX + randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + CLI_SESSION_EXPIRES_MS);

  await CliSessionTokenModel.create({
    token,
    userId,
    organizationId,
    projectId,
    expiresAt,
  });

  return { token, expiresAt };
};

/**
 * Resolves the session of a CLI token: its user, and the organization, project
 * and environment it currently selects.
 *
 * @param token - CLI session token.
 * @returns The session context, `project` being null when none is selected.
 */
export const getCliSessionTokenContext = async (
  token: string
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

  const [user, project, organization] = await Promise.all([
    getUserById(String(stored.userId)),
    stored.projectId ? getProjectById(stored.projectId) : null,
    getOrganizationById(stored.organizationId),
  ]);

  if (!user || !organization) {
    throw new GenericError('INVALID_ACCESS_TOKEN');
  }

  const projectAPI = project ? mapProjectToAPI(project) : null;
  const environments = projectAPI?.environments ?? [];
  const userAPI = mapUserToAPI(user);
  const organizationAPI = mapOrganizationToAPI(organization);
  const accessConstraints = getMemberAccessConstraints(
    project,
    String(stored.userId)
  );
  const environment =
    findSessionEnvironment(environments, stored.environmentId, {
      ...accessConstraints,
      roles: getSessionRoles({
        user: userAPI,
        project: projectAPI,
        organization: organizationAPI,
      }),
    }) ?? null;

  return {
    session: {
      id: String(stored._id),
      userId: String(stored.userId),
      expiresAt: stored.expiresAt,
      activeOrganizationId: stored.organizationId,
      activeProjectId: stored.projectId ?? undefined,
      activeEnvironmentId:
        environment && !environment.isDefault ? environment.id : undefined,
      isCliSession: true,
    } as unknown as SessionDataApi,
    user: userAPI,
    project: projectAPI,
    environment,
    ...accessConstraints,
    organization: organizationAPI,
    authType: 'session',
  };
};
