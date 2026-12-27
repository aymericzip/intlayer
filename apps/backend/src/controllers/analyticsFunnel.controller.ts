import type {
  AnalyticsRoutes,
  FunnelReport,
  FunnelTargetOption,
} from '@intlayer/backend-contract/analytics';
import * as funnelService from '@services/analyticsFunnel/funnel.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { type AppError, ErrorHandler, GenericError } from '@utils/errors';
import { mapFunnelToAPI } from '@utils/mapper/analyticsFunnel';
import { hasPermission } from '@utils/permissions';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Types } from 'mongoose';
import type { AnalyticsFunnelAPI } from '@/types/analytics.types';

/**
 * Project of the session, once the session may use its funnels.
 *
 * @throws GenericError `PROJECT_NOT_FOUND` or `PERMISSION_DENIED`.
 */
const requireFunnelProject = (
  request: Pick<FastifyRequest, 'session'>,
  permission: 'analytics:read' | 'analytics:write'
) => {
  const { project, user, roles } = request.session ?? {};

  if (!project) throw new GenericError('PROJECT_NOT_FOUND');
  if (!user || !hasPermission(roles ?? [], permission)(request.session ?? {})) {
    throw new GenericError('PERMISSION_DENIED');
  }

  return {
    projectId: new Types.ObjectId(String(project.id)),
    locales: (project.configuration?.internationalization?.locales ?? []).map(
      String
    ),
    userId: user.id,
  };
};

/** Answers with the result of a handler, or with its error. */
const reply200 = async <Data>(
  reply: FastifyReply,
  getData: () => Promise<Data>
): Promise<void> => {
  try {
    const data = await getData();

    return reply.status(200).send(formatResponse<Data>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Authenticated — saved funnels of the active project. */
export const getFunnels = async (
  request: ContractRequest<AnalyticsRoutes['getFunnels']>,
  reply: FastifyReply
): Promise<void> =>
  reply200<AnalyticsFunnelAPI[]>(reply, async () => {
    const { projectId } = requireFunnelProject(request, 'analytics:read');
    const funnels = await funnelService.findFunnels(projectId);

    return funnels.map(mapFunnelToAPI);
  });

/** Authenticated — saves a funnel in the active project. */
export const addFunnel = async (
  request: ContractRequest<AnalyticsRoutes['addFunnel']>,
  reply: FastifyReply
): Promise<void> =>
  reply200<AnalyticsFunnelAPI>(reply, async () => {
    const { projectId, userId } = requireFunnelProject(
      request,
      'analytics:write'
    );

    return mapFunnelToAPI(
      await funnelService.createFunnel(projectId, request.body, userId)
    );
  });

/** Authenticated — renames a funnel or changes its steps. */
export const updateFunnel = async (
  request: ContractRequest<AnalyticsRoutes['updateFunnel']>,
  reply: FastifyReply
): Promise<void> =>
  reply200<AnalyticsFunnelAPI>(reply, async () => {
    const { projectId } = requireFunnelProject(request, 'analytics:write');

    return mapFunnelToAPI(
      await funnelService.updateFunnel(
        projectId,
        request.params.funnelId,
        request.body
      )
    );
  });

/** Authenticated — deletes a funnel. */
export const deleteFunnel = async (
  request: ContractRequest<AnalyticsRoutes['deleteFunnel']>,
  reply: FastifyReply
): Promise<void> =>
  reply200<AnalyticsFunnelAPI>(reply, async () => {
    const { projectId } = requireFunnelProject(request, 'analytics:write');

    return mapFunnelToAPI(
      await funnelService.deleteFunnel(projectId, request.params.funnelId)
    );
  });

/** Authenticated — pages and goals a funnel step can use. */
export const getFunnelTargets = async (
  request: ContractRequest<AnalyticsRoutes['getFunnelTargets']>,
  reply: FastifyReply
): Promise<void> =>
  reply200<FunnelTargetOption[]>(reply, async () => {
    const { projectId, locales } = requireFunnelProject(
      request,
      'analytics:read'
    );

    return await funnelService.getFunnelTargets(
      projectId,
      request.query.range ?? '30d',
      locales
    );
  });

/** Authenticated — conversion through ordered steps, saved or not. */
export const runFunnelReport = async (
  request: ContractRequest<AnalyticsRoutes['runFunnelReport']>,
  reply: FastifyReply
): Promise<void> =>
  reply200<FunnelReport>(reply, async () => {
    const { projectId, locales } = requireFunnelProject(
      request,
      'analytics:read'
    );

    return await funnelService.runFunnelReport(
      projectId,
      request.body,
      locales
    );
  });
