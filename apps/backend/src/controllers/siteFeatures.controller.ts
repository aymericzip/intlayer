import { randomUUID } from 'node:crypto';
import {
  sendFlagUpdate,
  sendLiveCheck,
} from '@controllers/eventListener.controller';
import type {
  FlagsReadOnlyReason,
  LiveCheck,
  SiteExperiment,
  SiteFeaturesRoutes,
  SiteFlags,
  SitePageStats,
  SiteProject,
  SiteTable,
} from '@intlayer/backend-contract/siteFeatures';
import { getPageStats } from '@services/analyticsPageStats.service';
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
import type { Roles } from '@utils/permissions';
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
      request.query.url,
      request.query.clientIds?.split(',').filter(Boolean)
    );

    reply.send(formatResponse<SiteProject[]>({ data: projects }));
  });

/** Visits of one page of a site. */
export const getSitePageStats = async (
  request: ContractRequest<SiteFeaturesRoutes['getSitePageStats']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = await getSiteRequestContext(request);

    context.assertPermission('analytics:read');

    const stats = await getPageStats(
      context.scope.projectId,
      request.query.path,
      context.locales.locales.map(String)
    );

    reply.send(formatResponse<SitePageStats>({ data: stats }));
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

/** Role that lets a user read the flags of a project, not change them. */
const getFlagsReadOnlyReason = (roles: Roles[] = []): FlagsReadOnlyReason => {
  if (roles.includes('project_reviewer')) return 'reviewer';

  return roles.includes('admin') ? 'platformAdmin' : 'role';
};

/** Flags of a project, with the token to change them. */
export const getSiteFlags = async (
  request: ContractRequest<SiteFeaturesRoutes['getSiteFlags']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = await getSiteRequestContext(request);

    context.assertPermission('flag:read');

    const flags = await flagService.findFlags(context.scope);
    const canWrite = context.can('flag:write');

    reply.send(
      formatResponse<SiteFlags>({
        data: {
          flags: mapFlagsToAPI(flags) as unknown as SiteFlags['flags'],
          writeToken: canWrite
            ? signSiteFeaturesToken({
                userId: String(context.session.user.id),
                projectId: String(context.scope.projectId),
              })
            : null,
          readOnlyReason: canWrite
            ? null
            : getFlagsReadOnlyReason(context.session.roles),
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
