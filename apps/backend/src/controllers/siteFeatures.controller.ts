import { randomUUID } from 'node:crypto';
import {
  sendFlagUpdate,
  sendLiveCheck,
} from '@controllers/eventListener.controller';
import type {
  LiveCheck,
  SiteExperiment,
  SiteFeaturesRoutes,
  SiteFlags,
  SiteProject,
  SiteTable,
} from '@intlayer/backend-contract/siteFeatures';
import { listTableDocuments } from '@services/database/databaseTable.service';
import { findExperiments } from '@services/experiment/experiment.service';
import * as flagService from '@services/flag.service';
import * as siteFeaturesService from '@services/siteFeatures.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  isSiteFeaturesTokenValid,
  signSiteFeaturesToken,
} from '@utils/crypto/siteFeaturesToken';
import {
  type DatabaseRequestContext,
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { GenericError } from '@utils/errors';
import { mapFlagsToAPI, mapFlagToAPI } from '@utils/mapper/flag';
import { formatResponse } from '@utils/responseData';
import { requireSession } from '@utils/sessionGuards';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { FlagAPI } from '@/types/flag.types';

/** Request of a route naming its project and environment. */
type SiteScopeRequest = Pick<FastifyRequest, 'session'> & {
  params: { projectId: string };
  query: { environmentId?: string };
};

/** Context of a request on the project and environment it names. */
const getSiteRequestContext = async (
  request: SiteScopeRequest
): Promise<DatabaseRequestContext> =>
  getDatabaseRequestContext({
    session: (await siteFeaturesService.getSiteProjectSession(
      requireSession(request, 'user'),
      request.params.projectId,
      request.query.environmentId
    )) as FastifyRequest['session'],
  });

/** Projects of the user covering a site, and the features they use. */
export const getSiteProjects = async (
  request: ContractRequest<SiteFeaturesRoutes['getSiteProjects']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const projects = await siteFeaturesService.findSiteProjects(
      requireSession(request, 'user'),
      request.query.url
    );

    reply.send(formatResponse<SiteProject[]>({ data: projects }));
  });

/**
 * Sends a check id to the `intlayer live` servers of a project. Reading it
 * back on the site proves that a change made in Studio reaches this site.
 */
export const startLiveCheck = async (
  request: ContractRequest<SiteFeaturesRoutes['startLiveCheck']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const { scope } = await getSiteRequestContext(request);
    const checkId = randomUUID();
    const serverCount = sendLiveCheck({
      projectId: String(scope.projectId),
      environmentId: scope.environmentId ? String(scope.environmentId) : null,
      checkId,
    });

    reply.send(formatResponse<LiveCheck>({ data: { checkId, serverCount } }));
  });

/** Flags of a project, with the token to change them. */
export const getSiteFlags = async (
  request: ContractRequest<SiteFeaturesRoutes['getSiteFlags']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = await getSiteRequestContext(request);

    context.assertPermission('flag:read');

    const flags = await flagService.findFlags(context.scope);

    reply.send(
      formatResponse<SiteFlags>({
        data: {
          flags: mapFlagsToAPI(flags) as unknown as SiteFlags['flags'],
          writeToken: context.can('flag:write')
            ? signSiteFeaturesToken({
                userId: String(context.session.user.id),
                projectId: String(context.scope.projectId),
              })
            : null,
        },
      })
    );
  });

/** Changes the value of a flag and pushes it to `intlayer live`. */
export const updateSiteFlagValue = async (
  request: ContractRequest<SiteFeaturesRoutes['updateSiteFlagValue']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = await getSiteRequestContext(request);
    const userId = String(context.session.user.id);
    const isTokenValid = isSiteFeaturesTokenValid(
      request.headers.authorization?.replace(/^Bearer\s+/i, ''),
      { userId, projectId: String(context.scope.projectId) }
    );

    if (!isTokenValid) throw new GenericError('PERMISSION_DENIED');

    context.assertPermission('flag:write');

    const flag = mapFlagToAPI(
      await flagService.updateFlagValue(
        context.scope,
        request.params.flagKey,
        request.body.value,
        userId
      )
    );

    sendFlagUpdate({ flags: [flag], status: 'UPDATED' });

    reply.send(formatResponse<FlagAPI>({ data: flag }));
  });

/** Experiments of a project and their arms. */
export const getSiteExperiments = async (
  request: ContractRequest<SiteFeaturesRoutes['getSiteExperiments']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = await getSiteRequestContext(request);

    context.assertPermission('experiment:read');

    const experiments = await findExperiments(context.scope);

    reply.send(
      formatResponse<SiteExperiment[]>({
        data: experiments.map(({ key, name, status, flagKey, arms }) => ({
          key,
          name,
          status,
          flagKey,
          arms: arms.map(({ value, weight, isControl }) => ({
            value,
            weight,
            isControl,
          })),
        })),
      })
    );
  });

/** Database tables of a project and their record count. */
export const getSiteTables = async (
  request: ContractRequest<SiteFeaturesRoutes['getSiteTables']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = await getSiteRequestContext(request);

    context.assertPermission('databaseSchema:read');

    const tables = await listTableDocuments(context.scope);

    reply.send(
      formatResponse<SiteTable[]>({
        data: tables
          .filter(({ status }) => status !== 'archived')
          .map(({ name, recordCount, options }) => ({
            name,
            recordCount,
            isPublic: Boolean(options.publicRead),
          })),
      })
    );
  });
