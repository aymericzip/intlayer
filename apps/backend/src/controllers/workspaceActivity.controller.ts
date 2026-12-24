import type { WorkspaceActivityAPI } from '@intlayer/backend-contract/common';
import type { OrganizationRoutes } from '@intlayer/backend-contract/organization';
import type { ProjectRoutes } from '@intlayer/backend-contract/project';
import * as workspaceActivityService from '@services/workspaceActivity.service';
import { mapActivityToAPI } from '@utils/activity';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import { formatResponse } from '@utils/responseData';
import { assertAdmin } from '@utils/sessionGuards';
import type { FastifyReply } from 'fastify';

/** Recent activity of any organization. Admins only. */
export const getOrganizationActivity = async (
  request: ContractRequest<OrganizationRoutes['getOrganizationActivity']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    assertAdmin(request.session);

    const activity = await workspaceActivityService.getOrganizationActivity(
      request.params.organizationId
    );

    return reply.send(
      formatResponse<WorkspaceActivityAPI>({ data: mapActivityToAPI(activity) })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Recent activity of any project. Admins only. */
export const getProjectActivity = async (
  request: ContractRequest<ProjectRoutes['getProjectActivity']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    assertAdmin(request.session);

    const activity = await workspaceActivityService.getProjectActivity(
      request.params.projectId
    );

    return reply.send(
      formatResponse<WorkspaceActivityAPI>({ data: mapActivityToAPI(activity) })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
