import { z } from 'zod/mini';
import { deviceTraitSchema } from './analyticsDevices';
import {
  type FunnelAPI,
  type FunnelReport,
  type FunnelTargetOption,
  funnelInputSchema,
  funnelParamsSchema,
  funnelRangeSchema,
  funnelReportRequestSchema,
  funnelReportSchema,
  funnelSchema,
  funnelTargetOptionSchema,
} from './analyticsFunnel';
import {
  type AnalyticsAnnotation,
  type AnalyticsReport,
  type AnalyticsSchemaInfo,
  analyticsAnnotationSchema,
  analyticsAnnotationsQuerySchema,
  analyticsRealtimeReportRequestSchema,
  analyticsReportRequestSchema,
  analyticsReportSchema,
  analyticsSchemaInfoSchema,
} from './analyticsReport';
import { VISITOR_FILTER_MAX_LENGTH } from './analyticsVisitors';
import { dateTimeSchema } from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteQuerystring,
} from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

export * from './analyticsFunnel';

export * from './analyticsReport';
export * from './analyticsAttributes';
export * from './analyticsDevices';
export * from './analyticsVisitors';
export { PAGE_FLOW_ENTRANCE } from './pageFlow';

/** Kind of analytics event sent by the SDK. */
export const analyticsEventTypeSchema = z.enum([
  'page_view',
  'content_exposure',
  'conversion',
]);

/** One event as sent by the SDK (batched). */
export const incomingAnalyticsEventSchema = z.looseObject({
  type: analyticsEventTypeSchema,
  /** Client timestamp (epoch ms). */
  t: z.number(),
  locale: z.string(),
  url: z.string(),
  ref: z.optional(z.string()),
  dictionaryKey: z.optional(z.string()),
  keyPath: z.optional(z.string()),
  nodeType: z.optional(z.string()),
  variant: z.optional(z.string()),
  count: z.optional(z.number()),
  experimentKey: z.optional(z.string()),
  goal: z.optional(z.string()),
  value: z.optional(z.number()),
});

/**
 * Time windows of the audience report. `live` covers the sessions active in the
 * last 30 minutes, bucketed per minute. `all` starts at the first day with data.
 */
export const audienceRangeSchema = z.enum([
  'live',
  '1h',
  '24h',
  '7d',
  '30d',
  '90d',
  '6mo',
  '1y',
  '3y',
  'all',
]);

export const audienceGranularitySchema = z.enum([
  'minute',
  'hour',
  'day',
  'week',
  'month',
]);

export const audienceSeriesPointSchema = z.object({
  /** ISO bucket start. */
  bucket: z.string(),
  users: z.number(),
  views: z.number(),
});

const audienceBreakdownRowSchema = z.object({
  key: z.string(),
  users: z.number(),
  views: z.number(),
});

/** A session active in the `live` window, placed on the map. */
export const liveVisitorSchema = z.object({
  /** Opaque, non-reversible visitor id (prefix of the hashed session). */
  visitorId: z.string(),
  /** ISO country code, `ZZ` when unknown. */
  country: z.string(),
  /** City reported by the CDN, when available. */
  city: z.optional(z.string()),
  /** City-level latitude (rounded to ~1 km), when available. */
  latitude: z.optional(z.number()),
  /** City-level longitude (rounded to ~1 km), when available. */
  longitude: z.optional(z.number()),
  /** Locale the visitor is browsing in. */
  locale: z.optional(z.string()),
  /** Page of the visitor's latest activity. */
  currentUrl: z.string(),
  /** Pages the visitor was active on during the window. */
  pageCount: z.number(),
  /** Page views during the window. */
  views: z.number(),
  /** ISO date of the visitor's first activity in the window. */
  firstSeenAt: z.string(),
  /** ISO date of the visitor's latest activity. */
  lastSeenAt: z.string(),
  /** Minutes (`YYYY-MM-DDTHH:mm`, UTC) the visitor was active in, oldest first. */
  activeMinutes: z.array(z.string()),
});

/** One step of a live visitor's journey, oldest first. */
export const liveVisitorFlowStepSchema = z.object({
  url: z.string(),
  locale: z.optional(z.string()),
  /** ISO date the visitor reached the page. */
  firstSeenAt: z.string(),
  /** ISO date of the visitor's latest activity on the page. */
  lastSeenAt: z.string(),
  views: z.number(),
});

/**
 * Page journey of one live visitor over the `live` window. `visitor` is `null`
 * once the session has left the window (not an error: it simply went quiet).
 */
export const liveVisitorFlowSchema = z.object({
  visitor: z.nullable(liveVisitorSchema),
  steps: z.array(liveVisitorFlowStepSchema),
});

/** One page of a flow step; `url` is `null` for the "other pages" bucket. */
export const pageFlowNodeSchema = z.object({
  url: z.nullable(z.string()),
  /** Average navigations reaching this page at this step. */
  value: z.number(),
  /** Part of `value` that left the site from this page (`null` if unknown). */
  exits: z.nullable(z.number()),
});

/** Average navigations from a page of one step to a page of the next. */
export const pageFlowLinkSchema = z.object({
  /** Step of the source page; the target is on `fromStep + 1`. */
  fromStep: z.number(),
  fromUrl: z.nullable(z.string()),
  toUrl: z.nullable(z.string()),
  value: z.number(),
});

/** Averaged navigation flow starting from one page. */
export const pageFlowSchema = z.object({
  startUrl: z.string(),
  range: audienceRangeSchema,
  /** Pages per step, the starting page alone on step 0. */
  steps: z.array(z.array(pageFlowNodeSchema)),
  links: z.array(pageFlowLinkSchema),
});

/** Signed-in users by attribute, most users first. */
export const visitorAttributesSchema = z.array(
  z.object({ name: z.string(), rows: z.array(audienceBreakdownRowSchema) })
);

/** Visitors by trait of their device, most visitors first. */
export const visitorDevicesSchema = z.array(
  z.object({
    name: deviceTraitSchema,
    rows: z.array(audienceBreakdownRowSchema),
  })
);

export const audienceStatsSchema = z.object({
  usersToday: z.number(),
  usersLast7Days: z.number(),
  usersInRange: z.number(),
  viewsInRange: z.number(),
  range: audienceRangeSchema,
  rangeHours: z.number(),
  granularity: audienceGranularitySchema,
  series: z.array(audienceSeriesPointSchema),
  byLocale: z.array(audienceBreakdownRowSchema),
  byCountry: z.array(audienceBreakdownRowSchema),
  byPage: z.array(audienceBreakdownRowSchema),
  /** Signed-in users by attribute of `identify()`, not on the `live` range. */
  byAttribute: z.optional(visitorAttributesSchema),
  /** Visitors by device. Those counted before it was recorded are left out. */
  byDevice: z.optional(visitorDevicesSchema),
  /** Active sessions with their location — `live` range only. */
  liveVisitors: z.optional(z.array(liveVisitorSchema)),
  /** First UTC day with collected data (`YYYY-MM-DD`), `null` before any. */
  dataSince: z.nullable(z.string()),
});

const analyticsOverviewRowSchema = z.object({
  url: z.string(),
  locale: z.string(),
  views: z.number(),
});

const contentStatRowSchema = z.object({
  dictionaryKey: z.string(),
  keyPath: z.string(),
  locale: z.string(),
  exposures: z.number(),
});

const pageMetadataSchema = z.object({
  title: z.optional(z.string()),
  description: z.optional(z.string()),
});

const analyticsSetupStatusSchema = z.enum([
  'working',
  'missingApplicationURL',
  'unreachable',
  'notDetected',
  'unknownAccessKey',
  'otherDomain',
]);

const analyticsSetupCheckSchema = z.object({
  status: analyticsSetupStatusSchema,
  /** Last time events were stored for the project, `null` when never. */
  lastEventAt: z.nullable(dateTimeSchema),
});

const analyticsSetupProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  applicationURL: z.string(),
});

/**
 * Collected data an administrator can delete: `audience` (page views, visitors
 * and visits), `signals` (goals), `content` (exposures) and `experiments`
 * (results).
 */
export const analyticsDatasetSchema = z.enum([
  'audience',
  'signals',
  'content',
  'experiments',
]);

const deletedAnalyticsDataSchema = z.object({
  datasets: z.array(analyticsDatasetSchema),
});

/** Batch of SDK events, sent as `text/plain` JSON when the page is hiding. */
export const ingestAnalyticsBodySchema = z.looseObject({
  /** Token from `POST /api/public/token` (`analytics:ingest`). */
  token: z.optional(z.string()),
  /** @deprecated Superseded by `token`; still accepted. */
  clientId: z.optional(z.string()),
  sessionId: z.string(),
  /** Flag visitor id, sent with experiment activity. */
  visitorId: z.optional(z.string().check(z.maxLength(128))),
  sdkVersion: z.string(),
  events: z.array(incomingAnalyticsEventSchema),
});

/** Number of events the backend accepted. */
export const ingestAnalyticsResponseSchema = responseDataSchema(
  z.object({ accepted: z.number() })
);

/** REST contract of the `/api/analytics` routes. */
export const analyticsContract = defineRouteGroup({
  prefix: '/api/analytics',
  tag: 'Analytics',
  routes: {
    /** Kept for the deployed SDK versions, see `ingestPublicEvents`. */
    ingestAnalyticsEvents: defineRoute({
      method: 'POST',
      path: '/events',
      summary: 'Ingest SDK events (public browser token, rate limited)',
      schemas: {
        body: ingestAnalyticsBodySchema,
        response: { 200: ingestAnalyticsResponseSchema },
      },
    }),
    getAnalyticsOverview: defineRoute({
      method: 'GET',
      path: '/overview',
      summary: 'Page views per page and locale',
      schemas: {
        response: {
          200: responseDataSchema(z.array(analyticsOverviewRowSchema)),
        },
      },
    }),
    getAnalyticsAudience: defineRoute({
      method: 'GET',
      path: '/audience',
      summary: 'Audience report over a time window',
      schemas: {
        querystring: z.object({
          range: z.optional(z.string()),
          /** Legacy: converted to the closest range. */
          days: z.optional(z.string()),
          /** Visitors to keep: a `visitorFilterSchema` in JSON. */
          visitors: z.optional(
            z.string().check(z.maxLength(VISITOR_FILTER_MAX_LENGTH))
          ),
        }),
        response: { 200: responseDataSchema(audienceStatsSchema) },
      },
    }),
    getLiveVisitorFlow: defineRoute({
      method: 'GET',
      path: '/audience/live/visitors/:visitorId',
      summary: 'Page journey of a visitor active in the last 30 minutes',
      schemas: {
        params: z.object({
          visitorId: z.string().check(z.regex(/^[a-f0-9]{16}$/)),
        }),
        response: { 200: responseDataSchema(liveVisitorFlowSchema) },
      },
    }),
    getPageFlow: defineRoute({
      method: 'GET',
      path: '/page-flow',
      summary: 'Average page-to-page navigation flow from a starting page',
      schemas: {
        querystring: z.object({
          range: z.optional(z.string()),
          /** Starting page pathname; defaults to `/`. */
          startUrl: z.optional(z.string()),
          /** Visitors to keep: a `visitorFilterSchema` in JSON. */
          visitors: z.optional(
            z.string().check(z.maxLength(VISITOR_FILTER_MAX_LENGTH))
          ),
        }),
        response: { 200: responseDataSchema(pageFlowSchema) },
      },
    }),
    getVisitorAttributes: defineRoute({
      method: 'GET',
      path: '/visitor-attributes',
      summary: 'Attributes of the signed-in users over the last 90 days',
      schemas: {
        response: { 200: responseDataSchema(visitorAttributesSchema) },
      },
    }),
    getAnalyticsDomains: defineRoute({
      method: 'GET',
      path: '/domains',
      summary: 'Domains visited over the last 90 days, most visitors first',
      schemas: {
        response: { 200: responseDataSchema(z.array(z.string())) },
      },
    }),
    registerTeamDevice: defineRoute({
      method: 'POST',
      path: '/team-device',
      summary: 'Leave the visits of the current device out of the statistics',
      schemas: {
        body: z.object({
          /** Traits of the device, read as the SDK does. */
          deviceSignature: z.optional(z.string().check(z.maxLength(512))),
        }),
        response: {
          200: responseDataSchema(z.object({ isRegistered: z.boolean() })),
        },
      },
    }),
    getContentStats: defineRoute({
      method: 'GET',
      path: '/content-stats',
      summary: 'Content exposures per dictionary key path and locale',
      schemas: {
        response: { 200: responseDataSchema(z.array(contentStatRowSchema)) },
      },
    }),
    getAnalyticsSchema: defineRoute({
      method: 'GET',
      path: '/schema',
      summary:
        'Report dimensions, metrics, their compatibility, retention and experiments',
      schemas: {
        response: { 200: responseDataSchema(analyticsSchemaInfoSchema) },
      },
    }),
    runAnalyticsReport: defineRoute({
      method: 'POST',
      path: '/report',
      summary:
        'Aggregated report: metrics broken down by dimensions over date ranges',
      schemas: {
        body: analyticsReportRequestSchema,
        response: { 200: responseDataSchema(analyticsReportSchema) },
      },
    }),
    runAnalyticsRealtimeReport: defineRoute({
      method: 'POST',
      path: '/realtime-report',
      summary: 'Aggregated activity of the last minutes (up to one hour)',
      schemas: {
        body: analyticsRealtimeReportRequestSchema,
        response: { 200: responseDataSchema(analyticsReportSchema) },
      },
    }),
    getAnalyticsAnnotations: defineRoute({
      method: 'GET',
      path: '/annotations',
      summary:
        'Dated content and traffic events (dictionary edits, repo syncs, new locales, experiments)',
      schemas: {
        querystring: analyticsAnnotationsQuerySchema,
        response: {
          200: responseDataSchema(z.array(analyticsAnnotationSchema)),
        },
      },
    }),
    getFunnels: defineRoute({
      method: 'GET',
      path: '/funnels',
      summary: 'List the saved funnels of the project',
      schemas: {
        response: { 200: responseDataSchema(z.array(funnelSchema)) },
      },
    }),
    addFunnel: defineRoute({
      method: 'POST',
      path: '/funnels',
      summary: 'Save a funnel',
      schemas: {
        body: funnelInputSchema,
        response: { 200: responseDataSchema(funnelSchema) },
      },
    }),
    updateFunnel: defineRoute({
      method: 'PUT',
      path: '/funnels/:funnelId',
      summary: 'Rename a funnel or change its steps',
      schemas: {
        params: funnelParamsSchema,
        body: funnelInputSchema,
        response: { 200: responseDataSchema(funnelSchema) },
      },
    }),
    deleteFunnel: defineRoute({
      method: 'DELETE',
      path: '/funnels/:funnelId',
      summary: 'Delete a funnel',
      schemas: {
        params: funnelParamsSchema,
        response: { 200: responseDataSchema(funnelSchema) },
      },
    }),
    getFunnelTargets: defineRoute({
      method: 'GET',
      path: '/funnel-targets',
      summary:
        'Pages (without their locale prefix) and goals a funnel step can use',
      schemas: {
        querystring: z.object({ range: z.optional(funnelRangeSchema) }),
        response: {
          200: responseDataSchema(z.array(funnelTargetOptionSchema)),
        },
      },
    }),
    runFunnelReport: defineRoute({
      method: 'POST',
      path: '/funnel-report',
      summary:
        'Conversion through ordered steps, by language and country (steps need not be saved)',
      schemas: {
        body: funnelReportRequestSchema,
        response: { 200: responseDataSchema(funnelReportSchema) },
      },
    }),
    deleteAnalyticsData: defineRoute({
      method: 'POST',
      path: '/data/delete',
      summary:
        'Permanently delete collected data of the project, in all its environments',
      schemas: {
        body: z.object({
          datasets: z.array(analyticsDatasetSchema).check(z.minLength(1)),
        }),
        response: { 200: responseDataSchema(deletedAnalyticsDataSchema) },
      },
    }),
    getPageMetadata: defineRoute({
      method: 'GET',
      path: '/page-metadata',
      summary: 'Title and description of a page of the project',
      schemas: {
        querystring: z.object({ url: z.optional(z.string()) }),
        response: { 200: responseDataSchema(pageMetadataSchema) },
      },
    }),
    getAnalyticsSetupProjects: defineRoute({
      method: 'GET',
      path: '/setup-check/projects',
      summary: 'Projects of the user whose application URL covers a page',
      schemas: {
        querystring: z.object({ url: z.string() }),
        response: {
          200: responseDataSchema(z.array(analyticsSetupProjectSchema)),
        },
      },
    }),
    // GET: nothing is written, and the browser extension can call it (the CSRF
    // guard refuses cookie-authenticated writes of extension origins)
    checkAnalyticsSetup: defineRoute({
      method: 'GET',
      path: '/setup-check',
      summary:
        'Visit the application of a project to check it sends analytics events',
      schemas: {
        querystring: z.object({
          /** Defaults to the selected project. */
          projectId: z.optional(z.string()),
          /** Page of the site to visit, among those of the project. */
          url: z.optional(z.string()),
        }),
        response: { 200: responseDataSchema(analyticsSetupCheckSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/analytics` group, by name. */
export type AnalyticsRoutes = (typeof analyticsContract)['routes'];

export type AnalyticsDataset = z.output<typeof analyticsDatasetSchema>;
export type AnalyticsEventType = z.output<typeof analyticsEventTypeSchema>;
export type IncomingAnalyticsEvent = z.output<
  typeof incomingAnalyticsEventSchema
>;
export type AudienceRange = z.output<typeof audienceRangeSchema>;
export type AudienceGranularity = z.output<typeof audienceGranularitySchema>;
export type AudienceSeriesPoint = z.output<typeof audienceSeriesPointSchema>;
export type AudienceBreakdownRow = z.output<typeof audienceBreakdownRowSchema>;
export type AudienceStats = z.output<typeof audienceStatsSchema>;
export type LiveVisitor = z.output<typeof liveVisitorSchema>;
export type LiveVisitorFlowStep = z.output<typeof liveVisitorFlowStepSchema>;
export type LiveVisitorFlow = z.output<typeof liveVisitorFlowSchema>;
export type PageFlowNode = z.output<typeof pageFlowNodeSchema>;
export type PageFlowLink = z.output<typeof pageFlowLinkSchema>;
export type PageFlow = z.output<typeof pageFlowSchema>;
export type AnalyticsOverviewRow = z.output<typeof analyticsOverviewRowSchema>;
export type ContentStatRow = z.output<typeof contentStatRowSchema>;
export type PageMetadata = z.output<typeof pageMetadataSchema>;
export type AnalyticsSetupStatus = z.output<typeof analyticsSetupStatusSchema>;
export type AnalyticsSetupCheck = z.output<typeof analyticsSetupCheckSchema>;
export type AnalyticsSetupProject = z.output<
  typeof analyticsSetupProjectSchema
>;

export type IngestAnalyticsBody = RouteBodyInput<
  AnalyticsRoutes['ingestAnalyticsEvents']
>;
export type IngestAnalyticsResult = ResponseData<{ accepted: number }>;
export type GetAnalyticsOverviewResult = ResponseData<AnalyticsOverviewRow[]>;
export type GetContentStatsResult = ResponseData<ContentStatRow[]>;
export type GetAudienceResult = ResponseData<AudienceStats>;
export type GetLiveVisitorFlowResult = ResponseData<LiveVisitorFlow>;
export type GetPageFlowResult = ResponseData<PageFlow>;
export type VisitorAttributes = z.output<typeof visitorAttributesSchema>;
export type VisitorDevices = z.output<typeof visitorDevicesSchema>;
export type GetVisitorAttributesResult = ResponseData<VisitorAttributes>;
export type GetAnalyticsDomainsResult = ResponseData<string[]>;
export type RegisterTeamDeviceResult = ResponseData<{ isRegistered: boolean }>;
export type GetPageMetadataResult = ResponseData<PageMetadata>;
export type CheckAnalyticsSetupParams = RouteQuerystring<
  AnalyticsRoutes['checkAnalyticsSetup']
>;
export type CheckAnalyticsSetupResult = ResponseData<AnalyticsSetupCheck>;
export type GetAnalyticsSetupProjectsResult = ResponseData<
  AnalyticsSetupProject[]
>;
export type GetAnalyticsSchemaResult = ResponseData<AnalyticsSchemaInfo>;
export type RunAnalyticsReportResult = ResponseData<AnalyticsReport>;
export type GetAnalyticsAnnotationsResult = ResponseData<AnalyticsAnnotation[]>;
export type RunAnalyticsReportBody = RouteBodyInput<
  AnalyticsRoutes['runAnalyticsReport']
>;
export type RunAnalyticsRealtimeReportBody = RouteBodyInput<
  AnalyticsRoutes['runAnalyticsRealtimeReport']
>;
export type GetFunnelsResult = ResponseData<FunnelAPI[]>;
export type AddFunnelBody = RouteBodyInput<AnalyticsRoutes['addFunnel']>;
export type AddFunnelResult = ResponseData<FunnelAPI>;
export type UpdateFunnelBody = RouteBodyInput<AnalyticsRoutes['updateFunnel']>;
export type UpdateFunnelResult = ResponseData<FunnelAPI>;
export type DeleteFunnelResult = ResponseData<FunnelAPI>;
export type GetFunnelTargetsResult = ResponseData<FunnelTargetOption[]>;
export type RunFunnelReportBody = RouteBodyInput<
  AnalyticsRoutes['runFunnelReport']
>;
export type RunFunnelReportResult = ResponseData<FunnelReport>;
export type DeleteAnalyticsDataBody = RouteBodyInput<
  AnalyticsRoutes['deleteAnalyticsData']
>;
export type DeleteAnalyticsDataResult = ResponseData<
  z.output<typeof deletedAnalyticsDataSchema>
>;
