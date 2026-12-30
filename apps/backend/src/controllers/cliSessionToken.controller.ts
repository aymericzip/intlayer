import type {
  CliSessionScope,
  CliSessionTokenRoutes,
} from '@intlayer/backend-contract/cliSessionToken';
import {
  createCliSessionToken,
  revokeCliSessionToken,
} from '@services/cliSessionToken.service';
import { getProjectById } from '@services/project.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import { mapOrganizationToAPI } from '@utils/mapper/organization';
import { mapProjectToAPI } from '@utils/mapper/project';
import { mapUserToAPI } from '@utils/mapper/user';
import type { Permission } from '@utils/permissions';
import { formatResponse, type ResponseData } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { OrganizationAPI } from '@/types/organization.types';
import type { EnvironmentAPI, ProjectAPI } from '@/types/project.types';
import type { UserAPI } from '@/types/user.types';

export type CreateCliSessionTokenResult = ResponseData<{
  token: string;
  expiresAt: Date;
}>;

type CliSessionMe = {
  project: ProjectAPI;
  user: UserAPI | null;
  organization: OrganizationAPI | null;
  environment: EnvironmentAPI | null;
  permissions?: Permission[];
  scope?: CliSessionScope;
  expiresAt?: Date;
};

export type GetCliSessionMeResult = ResponseData<CliSessionMe>;

/**
 * Creates a two-week CLI session token tied to the authenticated user, on their
 * current organization and project. The user picks what it reaches. Requires a
 * valid browser session.
 *
 * Bearer sessions are refused: the token carries the user's full permissions,
 * so an access key limited by its grants (or a CLI token) must never mint one.
 */
export const createCliSessionTokenHandler = async (
  request: ContractRequest<CliSessionTokenRoutes['createCliSessionToken']>,
  reply: FastifyReply
): Promise<void> => {
  const { user, organization, project, authType } = request.session || {};

  if (!user) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'USER_NOT_DEFINED');
  }

  if (authType !== 'session') {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  if (!organization) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'ORGANIZATION_NOT_DEFINED'
    );
  }

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  try {
    const result = await createCliSessionToken(
      user.id,
      String(organization.id),
      String(project.id),
      request.body?.scope
    );

    return reply.send(
      formatResponse<{ token: string; expiresAt: Date }>({
        data: result,
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Revokes the CLI session token of the request, on `logout`. */
export const revokeCliSessionHandler = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { session } = request.session ?? {};

  if (!session?.isCliSession) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'SESSION_NOT_DEFINED'
    );
  }

  try {
    await revokeCliSessionToken(session.id);

    return reply.send(formatResponse<null>({ data: null }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Returns the user, organization, project and environment bound to the CLI session.
 * Used by the CLI to verify the session token and check config consistency,
 * and by the local editor to show who is signed in.
 */
export const getCliSessionMeHandler = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  const { project, user, organization, environment, permissions, session } =
    request.session || {};

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'PROJECT_NOT_DEFINED'
    );
  }

  try {
    const projectData = await getProjectById(String(project.id));

    if (!projectData) {
      return ErrorHandler.handleGenericErrorResponse(
        reply,
        'PROJECT_NOT_DEFINED'
      );
    }

    return reply.send(
      formatResponse<CliSessionMe>({
        data: {
          project: mapProjectToAPI(projectData),
          user: mapUserToAPI(user ?? null),
          organization: mapOrganizationToAPI(organization ?? null),
          environment: environment ?? null,
          permissions,
          ...(session?.isCliSession && {
            scope: session.cliSessionScope,
            expiresAt: session.expiresAt,
          }),
        },
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
