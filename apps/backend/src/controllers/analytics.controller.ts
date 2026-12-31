import type {
  VisitorAttributes,
  AnalyticsAnnotation,
  AnalyticsAnnotationType,
  AnalyticsDataset,
  AnalyticsReport,
  AnalyticsRoutes,
  AnalyticsSchemaInfo,
  AnalyticsSetupCheck,
  AnalyticsSetupProject,
} from '@intlayer/backend-contract/analytics';
import { ANALYTICS_ANNOTATION_TYPES } from '@intlayer/backend-contract/analytics';
import * as analyticsService from '@services/analytics.service';
import * as analyticsDeletionService from '@services/analyticsDeletion.service';
import {
  getDeviceHashes,
  registerTeamDevice as registerDevice,
} from '@services/analyticsIdentity/teamDevice.service';
import { resolveVisitorIdentity } from '@services/analyticsIdentity/visitorIdentity.service';
import * as analyticsProjectAccessService from '@services/analyticsProjectAccess.service';
import * as analyticsReportService from '@services/analyticsReport.service';
import * as analyticsSetupCheckService from '@services/analyticsSetupCheck.service';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import { verifyPublicBrowserTokenScope } from '@utils/crypto/publicBrowserToken';
import { type AppError, ErrorHandler, GenericError } from '@utils/errors';
import { isBotRequest } from '@utils/isBotRequest';
import { hasPermission } from '@utils/permissions';
import {
  findSiteApplication,
  getEnvironmentApplicationURL,
  getOriginDomain,
  getProjectApplicationURLs,
  isFromProjectDomain,
} from '@utils/projectApplicationURLs';
import { resolveRequestGeo } from '@utils/requestGeo';
import { formatResponse, type ResponseData } from '@utils/responseData';
import { requireSession } from '@utils/sessionGuards';
import { getVisitorDevice } from '@utils/visitorDevice';
import { parseVisitorFilter } from '@utils/visitorFilter';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { t } from 'fastify-intlayer';
import { Types } from 'mongoose';
import type {
  AnalyticsOverviewRow,
  AudienceRange,
  AudienceStats,
  ContentStatRow,
  LiveVisitorFlow,
  PageFlow,
  IncomingAnalyticsEvent,
  PageMetadata,
} from '@/types/analytics.types';
import type { Project } from '@/types/project.types';

/**
 * Whether the session may read the active project's analytics. OAuth2 access
 * keys need the `analytics:read` grant on top of their creator's role.
 */
const canReadAnalytics = (request: FastifyRequest): boolean =>
  Boolean(
    hasPermission(
      request.session?.roles ?? [],
      'analytics:read'
    )(request.session ?? {})
  );

/**
 * Returns the session project, once its analytics may be read.
 *
 * @throws GenericError `PROJECT_NOT_FOUND` or `PERMISSION_DENIED`.
 */
const requireReadableProject = (request: FastifyRequest): Project => {
  const project = request.session?.project;

  if (!project) throw new GenericError('PROJECT_NOT_FOUND');
  if (!canReadAnalytics(request)) throw new GenericError('PERMISSION_DENIED');

  return project;
};

/** Hard cap on events accepted per ingestion request. */
const MAX_EVENTS_PER_BATCH = 1000;

export type IngestAnalyticsBody = {
  /**
   * Short-lived ingest token obtained from
   * the public token exchange. Carried in the body rather than an
   * `Authorization` header because a page being
   * closed sends no header.
   */
  token?: string;
  /**
   * @deprecated Superseded by {@link IngestAnalyticsBody.token}. Still accepted
   * so already-deployed SDK versions keep reporting.
   */
  clientId?: string;
  sessionId: string;
  /** Flag visitor id, sent with experiment activity. */
  visitorId?: string;
  sdkVersion: string;
  events: IncomingAnalyticsEvent[];
};
export type IngestAnalyticsResult = ResponseData<{ accepted: number }>;

export type GetAnalyticsOverviewResult = ResponseData<AnalyticsOverviewRow[]>;
export type GetContentStatsResult = ResponseData<ContentStatRow[]>;
export type GetAudienceResult = ResponseData<AudienceStats>;
export type GetPageMetadataResult = ResponseData<PageMetadata>;

/**
 * Public — ingests a batch of analytics events.
 *
 * Attribution comes from the ingest token minted by
 * the public token exchange, which the SDK sends either as a bearer
 * token or — from a page being closed, which sends no header — in the body.
 * A bare `clientId` is still accepted so already-deployed SDK versions keep
 * reporting; that fallback can be dropped once they have cycled out.
 *
 * Only events of the domains of the project's configuration are stored,
 * whichever credential is sent: a project without one receives none.
 *
 * Unknown keys, invalid tokens and other origins are silently accepted (no data
 * is stored) so the endpoint never leaks project existence.
 *
 * Bot traffic is dropped here as well as in the SDK: this endpoint is public
 * and serves every already-deployed SDK version, so it must not rely on the
 * client-side gate alone.
 */
export const ingestAnalyticsEvents = async (
  request: FastifyRequest<{ Body: IngestAnalyticsBody }>,
  reply: FastifyReply
): Promise<void> => {
  const { token, clientId, sessionId, visitorId, events } = request.body ?? {};

  if (isBotRequest(request)) {
    // Silently accept — never tell a crawler its events were discarded.
    return reply
      .status(200)
      .send(formatResponse<{ accepted: number }>({ data: { accepted: 0 } }));
  }

  const bearerToken = request.headers.authorization
    ?.match(/^Bearer\s+(.+)$/i)?.[1]
    ?.trim();

  const tokenContext = verifyPublicBrowserTokenScope(
    bearerToken ?? token,
    'analytics:ingest'
  );
  const tokenProjectId = tokenContext?.projectId;

  if (
    (!tokenProjectId && !clientId) ||
    !Array.isArray(events) ||
    !events.length
  ) {
    return reply
      .status(200)
      .send(formatResponse<{ accepted: number }>({ data: { accepted: 0 } }));
  }

  try {
    const project = await analyticsService.resolveIngestProject(
      tokenProjectId ? { projectId: tokenProjectId } : { clientId: clientId! }
    );

    if (
      !project ||
      !isFromProjectDomain(request.headers.origin, project.applicationURLs)
    ) {
      // Silently accept — do not reveal whether the key exists.
      return reply
        .status(200)
        .send(formatResponse<{ accepted: number }>({ data: { accepted: 0 } }));
    }

    const boundedEvents = events.slice(0, MAX_EVENTS_PER_BATCH);
    await analyticsService.ingestEvents(project.id, boundedEvents, {
      sessionId,
      visitorId,
      locales: project.locales,
      domain: getOriginDomain(request.headers.origin),
      ...resolveRequestGeo(request),
      // Replaced by the one of the token, which also knows the screen
      device: getVisitorDevice(request.headers['user-agent']),
      // Resolved by the token exchange, unless the page closed before it
      ...(tokenContext
        ? tokenContext.visitor
        : await resolveVisitorIdentity(request, project)),
    });

    return reply.status(200).send(
      formatResponse<{ accepted: number }>({
        data: { accepted: boundedEvents.length },
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — page/locale totals for the active project.
 */
export const getAnalyticsOverview = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsService.getOverview(
      new Types.ObjectId(String(project.id))
    );
    return reply
      .status(200)
      .send(formatResponse<AnalyticsOverviewRow[]>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — per-content exposure totals for the active project.
 */
export const getContentStats = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsService.getContentStats(
      new Types.ObjectId(String(project.id))
    );
    return reply.status(200).send(formatResponse<ContentStatRow[]>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Authenticated — attributes of the signed-in users, to filter the reports. */
export const getVisitorAttributes = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsService.getVisitorAttributes(
      new Types.ObjectId(String(project.id))
    );

    return reply.status(200).send(formatResponse<VisitorAttributes>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Authenticated — domains visited, to filter the reports. */
export const getAnalyticsDomains = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsService.getVisitedDomains(
      new Types.ObjectId(String(project.id))
    );

    return reply.status(200).send(formatResponse<string[]>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — remembers the device of the member using Studio, so that
 * their visits of the sites of their projects leave the statistics.
 */
export const registerTeamDevice = async (
  request: ContractRequest<AnalyticsRoutes['registerTeamDevice']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { user } = requireSession(request, 'user');
    // The account of the demo is shared by every visitor
    const deviceHashes = request.session?.isDemo
      ? null
      : getDeviceHashes(request, request.body.deviceSignature);

    if (deviceHashes) await registerDevice(user.id, deviceHashes);

    return reply.status(200).send(
      formatResponse<{ isRegistered: boolean }>({
        data: { isRegistered: deviceHashes !== null },
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Resolves the requested audience window from the query string. Prefers the
 * named `?range=` parameter and falls back to the legacy `?days=` one, so
 * clients predating the named ranges keep working.
 */
const resolveAudienceRange = (query: {
  range?: string;
  days?: string;
}): AudienceRange => {
  if (query.range && analyticsService.isAudienceRange(query.range)) {
    return query.range;
  }

  if (query.days) {
    const days = Number.parseInt(query.days, 10);
    if (Number.isFinite(days) && days > 0) {
      return analyticsService.audienceRangeFromDays(days);
    }
  }

  return analyticsService.DEFAULT_AUDIENCE_RANGE;
};

/**
 * Authenticated — page journey of one visitor active in the last 30 minutes,
 * for the live map. Answers `visitor: null` once the session went quiet.
 */
export const getLiveVisitorFlow = async (
  request: FastifyRequest<{ Params: { visitorId: string } }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsService.getLiveVisitorFlow(
      new Types.ObjectId(String(project.id)),
      request.params.visitorId
    );
    return reply.status(200).send(formatResponse<LiveVisitorFlow>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — audience report for the active project: distinct visitors
 * (today / 7d / window), page views, the evolution series, and locale +
 * country breakdowns. Accepts an optional `?range=` window (`live`, `1h`,
 * `24h`, `7d`, `30d`, `90d`, `6mo`, `1y`, `3y`, `all`; default `30d`) or the
 * legacy `?days=`.
 */
export const getAnalyticsAudience = async (
  request: FastifyRequest<{
    Querystring: { range?: string; days?: string; visitors?: string };
  }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsService.getAudience(
      new Types.ObjectId(String(project.id)),
      resolveAudienceRange(request.query ?? {}),
      parseVisitorFilter(request.query?.visitors)
    );
    return reply.status(200).send(formatResponse<AudienceStats>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Whether a URL belongs to an application origin of the project. Metadata is only
 * fetched for the project's own pages, never for arbitrary hosts.
 *
 * @param url - Absolute page URL.
 * @param applicationURLs - URLs the project and its environments are served on.
 */
export const isProjectPageUrl = (
  url: string,
  applicationURLs: readonly string[]
): boolean =>
  URL.canParse(url) &&
  applicationURLs.some(
    (applicationURL) =>
      URL.canParse(applicationURL) &&
      new URL(url).origin === new URL(applicationURL).origin
  );

/** Longest starting page accepted — matches the ingested url cap. */
const MAX_START_URL_LENGTH = 512;

/**
 * Authenticated — averaged page-to-page navigation flow from a starting page
 * (`?startUrl=`, default `/`) over the `?range=` window.
 */
export const getPageFlow = async (
  request: FastifyRequest<{
    Querystring: {
      range?: string;
      startUrl?: string;
      visitors?: string;
    };
  }>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const startUrl =
      request.query?.startUrl?.slice(0, MAX_START_URL_LENGTH) || '/';

    const data = await analyticsService.getPageFlow(
      new Types.ObjectId(String(project.id)),
      resolveAudienceRange(request.query ?? {}),
      startUrl,
      parseVisitorFilter(request.query?.visitors)
    );
    return reply.status(200).send(formatResponse<PageFlow>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — fetches page metadata (title and meta description) for a given page URL.
 */
export const getPageMetadata = async (
  request: FastifyRequest<{ Querystring: { url?: string } }>,
  reply: FastifyReply
): Promise<void> => {
  const { project, environment } = request.session ?? {};

  if (!project) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PROJECT_NOT_FOUND');
  }

  if (!canReadAnalytics(request)) {
    return ErrorHandler.handleGenericErrorResponse(reply, 'PERMISSION_DENIED');
  }

  const rawUrl = request.query?.url?.trim();
  if (!rawUrl) {
    return reply
      .status(200)
      .send(
        formatResponse<PageMetadata>({ data: { title: '', description: '' } })
      );
  }

  let targetUrl = rawUrl;
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    const applicationUrl = getEnvironmentApplicationURL(project, environment);
    if (applicationUrl) {
      try {
        targetUrl = new URL(targetUrl, applicationUrl).href;
      } catch {
        return reply.status(200).send(
          formatResponse<PageMetadata>({
            data: { title: '', description: '' },
          })
        );
      }
    } else {
      return reply
        .status(200)
        .send(
          formatResponse<PageMetadata>({ data: { title: '', description: '' } })
        );
    }
  }

  if (!isProjectPageUrl(targetUrl, getProjectApplicationURLs(project))) {
    return reply
      .status(200)
      .send(
        formatResponse<PageMetadata>({ data: { title: '', description: '' } })
      );
  }

  try {
    const data = await analyticsService.getPageMetadata(targetUrl);
    return reply.status(200).send(formatResponse<PageMetadata>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Answers a report error with the reasons, so API and MCP clients can fix
 * the request; anything else goes through the generic error handling.
 */
const handleReportError = (reply: FastifyReply, error: unknown): void => {
  if (error instanceof analyticsReportService.AnalyticsReportError) {
    return ErrorHandler.handleGenericErrorResponse(
      reply,
      'INVALID_REQUEST_BODY',
      { message: error.message, issues: error.issues }
    );
  }

  return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
};

/**
 * Authenticated — dimensions, metrics and their compatibility, retention,
 * locales and experiments of the active project.
 */
export const getAnalyticsSchema = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsReportService.getSchemaInfo(
      new Types.ObjectId(String(project.id)),
      (project.configuration?.internationalization?.locales ?? []).map(String)
    );
    return reply
      .status(200)
      .send(formatResponse<AnalyticsSchemaInfo>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — aggregated report of the active project: metrics broken
 * down by dimensions over one to four date ranges.
 */
export const runAnalyticsReport = async (
  request: ContractRequest<AnalyticsRoutes['runAnalyticsReport']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsReportService.runReport(
      new Types.ObjectId(String(project.id)),
      request.body
    );
    return reply.status(200).send(formatResponse<AnalyticsReport>({ data }));
  } catch (error) {
    return handleReportError(reply, error);
  }
};

/**
 * Authenticated — aggregated activity of the active project over the last
 * minutes (up to one hour).
 */
export const runAnalyticsRealtimeReport = async (
  request: ContractRequest<AnalyticsRoutes['runAnalyticsRealtimeReport']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const data = await analyticsReportService.runRealtimeReport(
      new Types.ObjectId(String(project.id)),
      request.body
    );
    return reply.status(200).send(formatResponse<AnalyticsReport>({ data }));
  } catch (error) {
    return handleReportError(reply, error);
  }
};

/** Parses the comma-separated `types` query, dropping unknown values. */
const parseAnnotationTypes = (
  types: string | undefined
): AnalyticsAnnotationType[] | undefined =>
  types
    ?.split(',')
    .map((type) => type.trim())
    .filter((type): type is AnalyticsAnnotationType =>
      (ANALYTICS_ANNOTATION_TYPES as readonly string[]).includes(type)
    );

/**
 * Authenticated — dated content and traffic events of the active project,
 * to explain changes in its reports.
 */
export const getAnalyticsAnnotations = async (
  request: ContractRequest<AnalyticsRoutes['getAnalyticsAnnotations']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const project = requireReadableProject(request);
    const { startDate, endDate, types, limit } = request.query ?? {};
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;

    const data = await analyticsReportService.getAnnotations(
      new Types.ObjectId(String(project.id)),
      {
        startDate,
        endDate,
        types: parseAnnotationTypes(types),
        limit: Number.isFinite(parsedLimit) ? parsedLimit : undefined,
      }
    );
    return reply
      .status(200)
      .send(formatResponse<AnalyticsAnnotation[]>({ data }));
  } catch (error) {
    return handleReportError(reply, error);
  }
};

/**
 * Authenticated — projects of the user a page belongs to, from their
 * application URL. Only public fields: never the access keys.
 */
export const getAnalyticsSetupProjects = async (
  request: ContractRequest<AnalyticsRoutes['getAnalyticsSetupProjects']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const session = requireSession(request, 'user');
    const projects =
      await analyticsProjectAccessService.findAnalyticsProjectsByURL(
        session,
        request.query.url
      );
    const data = projects.map<AnalyticsSetupProject>((project) => ({
      id: String(project.id),
      name: project.name,
      applicationURL:
        findSiteApplication(project, request.query.url)?.applicationURL ?? '',
    }));

    return reply
      .status(200)
      .send(formatResponse<AnalyticsSetupProject[]>({ data }));
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/**
 * Authenticated — visits the application of a project (default: the active
 * one) to check it sends analytics events, and tells when Studio last
 * received some. Visits the environment serving `url`, else the active one.
 */
export const checkAnalyticsSetup = async (
  request: ContractRequest<AnalyticsRoutes['checkAnalyticsSetup']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { projectId, url } = request.query;
    const project = projectId
      ? await analyticsProjectAccessService.getReadableAnalyticsProject(
          requireSession(request, 'user'),
          projectId
        )
      : requireReadableProject(request);

    const applicationURL =
      (url && findSiteApplication(project, url)?.applicationURL) ||
      getEnvironmentApplicationURL(
        project,
        projectId ? null : request.session?.environment
      );

    const status = await analyticsSetupCheckService.checkAnalyticsSetup(
      String(project.id),
      applicationURL
    );
    // Read after the visit, which leaves time for pending events to arrive
    const lastEventDate = await analyticsService.getLastEventDate(
      new Types.ObjectId(String(project.id))
    );

    return reply.status(200).send(
      formatResponse<AnalyticsSetupCheck>({
        data: { status, lastEventAt: lastEventDate?.toISOString() ?? null },
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};

/** Authenticated — permanently deletes collected data of the active project. */
export const deleteAnalyticsData = async (
  request: ContractRequest<AnalyticsRoutes['deleteAnalyticsData']>,
  reply: FastifyReply
): Promise<void> => {
  try {
    const { project, roles } = request.session ?? {};

    if (!project) throw new GenericError('PROJECT_NOT_FOUND');
    if (!hasPermission(roles ?? [], 'analytics:admin')(request.session ?? {})) {
      throw new GenericError('PERMISSION_DENIED');
    }

    const { datasets } = request.body;

    await analyticsDeletionService.deleteAnalyticsData(
      new Types.ObjectId(String(project.id)),
      datasets
    );

    return reply.status(200).send(
      formatResponse<{ datasets: AnalyticsDataset[] }>({
        message: t({
          en: 'Analytics data deleted',
          'en-GB': 'Analytics data deleted',
          fr: 'Données analytiques supprimées',
          es: 'Datos de analítica eliminados',
          ru: 'Данные аналитики удалены',
          ja: '分析データを削除しました',
          ko: '분석 데이터가 삭제되었습니다',
          zh: '分析数据已删除',
          de: 'Analysedaten gelöscht',
          ar: 'تم حذف بيانات التحليلات',
          it: 'Dati analitici eliminati',
          pt: 'Dados de análise excluídos',
          hi: 'एनालिटिक्स डेटा हटाया गया',
          tr: 'Analiz verileri silindi',
          pl: 'Usunięto dane analityczne',
          id: 'Data analitik dihapus',
          vi: 'Đã xóa dữ liệu phân tích',
          uk: 'Дані аналітики видалено',
          'he-IL': 'נתוני האנליטיקה נמחקו',
        }),
        data: { datasets },
      })
    );
  } catch (error) {
    return ErrorHandler.handleAppErrorResponse(reply, error as AppError);
  }
};
