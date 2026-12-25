import type {
  InstanceRoutes,
  InstanceServices,
} from '@intlayer/backend-contract/instance';
import { getInstanceServices as readInstanceServices } from '@services/instance.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler } from '@utils/errors';
import { formatResponse } from '@utils/responseData';
import { requireSession } from '@utils/sessionGuards';
import type { FastifyReply } from 'fastify';

/**
 * Tells a signed-in user which optional services the instance runs without,
 * for Studio to explain what is unavailable.
 */
export const getInstanceServices = async (
  request: ContractRequest<InstanceRoutes['getInstanceServices']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    requireSession(request, 'user');

    return reply.send(
      formatResponse<InstanceServices>({ data: await readInstanceServices() })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
