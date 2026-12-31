import type {
  GetAnalyticsDomainsResult,
  GetVisitorAttributesResult,
  VisitorFilter,
  AddFunnelBody,
  AddFunnelResult,
  AnalyticsAnnotationType,
  AnalyticsRoutes,
  AudienceRange,
  analyticsContract,
  GetAnalyticsAnnotationsResult,
  GetAnalyticsOverviewResult,
  GetAnalyticsSchemaResult,
  GetAudienceResult,
  GetContentStatsResult,
  GetLiveVisitorFlowResult,
  GetPageFlowResult,
  CheckAnalyticsSetupParams,
  CheckAnalyticsSetupResult,
  DeleteAnalyticsDataBody,
  DeleteAnalyticsDataResult,
  DeleteFunnelResult,
  FunnelRange,
  GetFunnelsResult,
  GetFunnelTargetsResult,
  GetAnalyticsSetupProjectsResult,
  GetPageMetadataResult,
  IngestAnalyticsBody,
  IngestAnalyticsResult,
  RegisterTeamDeviceResult,
  RunAnalyticsRealtimeReportBody,
  RunAnalyticsReportBody,
  RunAnalyticsReportResult,
  RunFunnelReportBody,
  RunFunnelReportResult,
  UpdateFunnelBody,
  UpdateFunnelResult,
} from '@intlayer/backend-contract/analytics';
import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';

/** Prefix of the routes, checked against the backend contract. */
const analyticsGroup = {
  prefix: '/api/analytics',
} as const satisfies Pick<typeof analyticsContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const analyticsEndpoints = {
  ingestAnalyticsEvents: { method: 'POST', path: '/events' },
  getAnalyticsOverview: { method: 'GET', path: '/overview' },
  getAnalyticsAudience: { method: 'GET', path: '/audience' },
  getPageFlow: { method: 'GET', path: '/page-flow' },
  getLiveVisitorFlow: {
    method: 'GET',
    path: '/audience/live/visitors/:visitorId',
  },
  getVisitorAttributes: { method: 'GET', path: '/visitor-attributes' },
  getAnalyticsDomains: { method: 'GET', path: '/domains' },
  registerTeamDevice: { method: 'POST', path: '/team-device' },
  getContentStats: { method: 'GET', path: '/content-stats' },
  getPageMetadata: { method: 'GET', path: '/page-metadata' },
  getAnalyticsSetupProjects: { method: 'GET', path: '/setup-check/projects' },
  checkAnalyticsSetup: { method: 'GET', path: '/setup-check' },
  getAnalyticsSchema: { method: 'GET', path: '/schema' },
  runAnalyticsReport: { method: 'POST', path: '/report' },
  runAnalyticsRealtimeReport: { method: 'POST', path: '/realtime-report' },
  getAnalyticsAnnotations: { method: 'GET', path: '/annotations' },
  getFunnels: { method: 'GET', path: '/funnels' },
  addFunnel: { method: 'POST', path: '/funnels' },
  updateFunnel: { method: 'PUT', path: '/funnels/:funnelId' },
  deleteFunnel: { method: 'DELETE', path: '/funnels/:funnelId' },
  getFunnelTargets: { method: 'GET', path: '/funnel-targets' },
  runFunnelReport: { method: 'POST', path: '/funnel-report' },
  deleteAnalyticsData: { method: 'POST', path: '/data/delete' },
} as const satisfies RouteEndpoints<AnalyticsRoutes>;

export const getAnalyticsAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /**
   * Ingest a batch of analytics events. Public — attribution is by the
   * project's `clientId` in the body.
   * @param body - Session id, sdk version, and the collected events.
   * @returns The number of accepted events.
   */
  const sendEvents = async (
    body: IngestAnalyticsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<IngestAnalyticsResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.ingestAnalyticsEvents
      ),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.ingestAnalyticsEvents.method,
        body,
      }
    );

  /**
   * Page/locale totals for the authenticated project.
   * @returns Views grouped by url and locale.
   */
  const getOverview = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetAnalyticsOverviewResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getAnalyticsOverview
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getAnalyticsOverview.method }
    );

  /**
   * Audience report: distinct visitors (today / 7d / window), page views, the
   * evolution series, and locale + country breakdowns.
   * @param range - Rolling window, either a named range (`1h`, `24h`, `7d`,
   *   `30d`, `90d`, `6mo`, `1y`, `3y`, `all`) or a number of days (default 30).
   * @param visitors - Visitors to keep, everyone but the team by default.
   * @returns The audience statistics.
   */
  const getAudience = async (
    range: AudienceRange | number = 30,
    otherOptions: FetcherOptions = {},
    visitors?: VisitorFilter
  ) =>
    await fetcher<GetAudienceResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getAnalyticsAudience
      ),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.getAnalyticsAudience.method,
        params: {
          ...(typeof range === 'number' ? { days: String(range) } : { range }),
          ...(visitors && { visitors: JSON.stringify(visitors) }),
        },
      }
    );

  /**
   * Attributes the signed-in users had over the last 90 days, with their
   * values, to filter the reports by.
   */
  const getVisitorAttributes = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetVisitorAttributesResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getVisitorAttributes
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getVisitorAttributes.method }
    );

  /**
   * Domains visited over the last 90 days, most visitors first.
   */
  const getDomains = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetAnalyticsDomainsResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getAnalyticsDomains
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getAnalyticsDomains.method }
    );

  /**
   * Leaves the visits of the current device out of the statistics of the
   * projects of the user.
   * @param deviceSignature - Traits of the device, read as the SDK does.
   */
  const registerTeamDevice = async (
    deviceSignature?: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<RegisterTeamDeviceResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.registerTeamDevice
      ),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.registerTeamDevice.method,
        body: { deviceSignature },
      }
    );

  /**
   * Per-content exposure totals — "which content is actually shown".
   * @returns Exposures grouped by dictionary key, key path, and locale.
   */
  const getContentStats = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetContentStatsResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getContentStats
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getContentStats.method }
    );

  /**
   * Averaged page-to-page navigation flow from a starting page.
   * @param range - Rolling window of the report.
   * @param startUrl - Starting page pathname (default `/`).
   * @param visitors - Visitors to keep, everyone but the team by default.
   * @returns The flow steps and the links between them.
   */
  const getPageFlow = async (
    range: AudienceRange,
    startUrl: string,
    otherOptions: FetcherOptions = {},
    visitors?: VisitorFilter
  ) =>
    await fetcher<GetPageFlowResult>(
      buildRouteURL(backendURL, analyticsGroup, analyticsEndpoints.getPageFlow),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.getPageFlow.method,
        params: {
          range,
          startUrl,
          ...(visitors && { visitors: JSON.stringify(visitors) }),
        },
      }
    );

  /**
   * Page journey of a visitor active in the last 30 minutes.
   * @param visitorId - The visitor id from the `live` audience report.
   * @returns The visitor and its steps (`visitor: null` once it went quiet).
   */
  const getLiveVisitorFlow = async (
    visitorId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetLiveVisitorFlowResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getLiveVisitorFlow,
        { visitorId }
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getLiveVisitorFlow.method }
    );

  /**
   * Page metadata (title and meta description) for a given url.
   * @param url - The page url to inspect.
   * @returns Title and description of the page.
   */
  const getPageMetadata = async (
    url: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetPageMetadataResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getPageMetadata
      ),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.getPageMetadata.method,
        params: { url },
      }
    );

  /**
   * Projects of the user whose `auth.applicationURL` covers a page.
   *
   * @param url - Absolute URL of the page.
   */
  const getSetupProjects = async (
    url: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetAnalyticsSetupProjectsResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getAnalyticsSetupProjects
      ),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.getAnalyticsSetupProjects.method,
        params: { url },
      }
    );

  /**
   * Visits the application of a project to check it sends analytics events.
   *
   * @param params - Project to check (default: the selected one).
   */
  const checkSetup = async (
    params: CheckAnalyticsSetupParams = {},
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<CheckAnalyticsSetupResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.checkAnalyticsSetup
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.checkAnalyticsSetup.method, params }
    );

  /**
   * What can be reported on: dimensions, metrics and their compatibility,
   * retention, the project's locales and its experiments.
   */
  const getSchema = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetAnalyticsSchemaResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getAnalyticsSchema
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getAnalyticsSchema.method }
    );

  /**
   * Aggregated report: metrics broken down by dimensions over date ranges.
   * @param body - Date ranges, dimensions, metrics, filters, order, paging.
   */
  const runReport = async (
    body: RunAnalyticsReportBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<RunAnalyticsReportResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.runAnalyticsReport
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.runAnalyticsReport.method, body }
    );

  /**
   * Aggregated activity of the last minutes (up to one hour).
   * @param body - Dimensions, metrics, window and filters.
   */
  const runRealtimeReport = async (
    body: RunAnalyticsRealtimeReportBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<RunAnalyticsReportResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.runAnalyticsRealtimeReport
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.runAnalyticsRealtimeReport.method, body }
    );

  /**
   * Dated content and traffic events, to explain report changes.
   * @param query - Window (`YYYY-MM-DD`, `today`, `NdaysAgo`), types, limit.
   */
  const getAnnotations = async (
    query: {
      startDate?: string;
      endDate?: string;
      types?: AnalyticsAnnotationType[];
      limit?: number;
    } = {},
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetAnalyticsAnnotationsResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getAnalyticsAnnotations
      ),
      authAPIOptions,
      otherOptions,
      {
        method: analyticsEndpoints.getAnalyticsAnnotations.method,
        params: {
          ...(query.startDate && { startDate: query.startDate }),
          ...(query.endDate && { endDate: query.endDate }),
          ...(query.types?.length && { types: query.types.join(',') }),
          ...(query.limit !== undefined && { limit: String(query.limit) }),
        },
      }
    );

  /**
   * Saved funnels of the project.
   */
  const getFunnels = async (otherOptions: FetcherOptions = {}) =>
    await fetcher<GetFunnelsResult>(
      buildRouteURL(backendURL, analyticsGroup, analyticsEndpoints.getFunnels),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getFunnels.method }
    );

  /**
   * Saves a funnel.
   * @param body - Name and ordered steps.
   */
  const addFunnel = async (
    body: AddFunnelBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<AddFunnelResult>(
      buildRouteURL(backendURL, analyticsGroup, analyticsEndpoints.addFunnel),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.addFunnel.method, body }
    );

  /**
   * Renames a funnel or changes its steps.
   * @param funnelId - Id of the funnel.
   * @param body - Name and ordered steps.
   */
  const updateFunnel = async (
    funnelId: string,
    body: UpdateFunnelBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateFunnelResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.updateFunnel,
        { funnelId }
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.updateFunnel.method, body }
    );

  /**
   * Deletes a funnel.
   * @param funnelId - Id of the funnel.
   */
  const deleteFunnel = async (
    funnelId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteFunnelResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.deleteFunnel,
        { funnelId }
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.deleteFunnel.method }
    );

  /**
   * Pages (without their locale prefix) and goals a funnel step can use.
   * @param range - Rolling window they were seen in.
   */
  const getFunnelTargets = async (
    range: FunnelRange,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetFunnelTargetsResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.getFunnelTargets
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.getFunnelTargets.method, params: { range } }
    );

  /**
   * Conversion of the visits through ordered steps, saved or not.
   * @param body - Steps, window, and language or country to limit it to.
   */
  const runFunnelReport = async (
    body: RunFunnelReportBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<RunFunnelReportResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.runFunnelReport
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.runFunnelReport.method, body }
    );

  /**
   * Permanently deletes collected data of the project, in all its environments.
   * Needs `analytics:admin`.
   * @param body - Data to delete.
   */
  const deleteData = async (
    body: DeleteAnalyticsDataBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteAnalyticsDataResult>(
      buildRouteURL(
        backendURL,
        analyticsGroup,
        analyticsEndpoints.deleteAnalyticsData
      ),
      authAPIOptions,
      otherOptions,
      { method: analyticsEndpoints.deleteAnalyticsData.method, body }
    );

  return {
    deleteData,
    getFunnels,
    addFunnel,
    updateFunnel,
    deleteFunnel,
    getFunnelTargets,
    runFunnelReport,
    sendEvents,
    getSchema,
    runReport,
    runRealtimeReport,
    getAnnotations,
    getOverview,
    getAudience,
    getLiveVisitorFlow,
    getPageFlow,
    getVisitorAttributes,
    getDomains,
    registerTeamDevice,
    getContentStats,
    getPageMetadata,
    getSetupProjects,
    checkSetup,
  };
};

/**
 * Authenticated `analytics` endpoint bound to an Intlayer Studio authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const analyticsEndpoint = createEndpoint(getAnalyticsAPI);
