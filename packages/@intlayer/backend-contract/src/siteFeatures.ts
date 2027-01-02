import { z } from 'zod/mini';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteParams,
} from './defineRoute';
import { flagSchema } from './flag';
import { type ResponseData, responseDataSchema } from './responseData';

const flagValueSchema = z.union([z.boolean(), z.string()]);

/** Intlayer features a project uses, from its pushed configuration. */
const siteFeaturesSchema = z.object({
  analytics: z.boolean(),
  liveContent: z.boolean(),
  flags: z.boolean(),
  experiments: z.boolean(),
  database: z.boolean(),
});

const siteEnvironmentSchema = z.object({
  /** `null` for production. */
  id: z.nullable(z.string()),
  name: z.string(),
});

/** Project whose application URL covers a site. */
const siteProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  applicationURL: z.string(),
  /** Whether the site uses an access key of the project. */
  ownsAccessKey: z.boolean(),
  /** Backend of the pushed configuration. */
  backendURL: z.string(),
  /** `liveContent.url`; `null` when the site serves the live routes itself. */
  liveContentURL: z.nullable(z.string()),
  /** Environments the user may open, the one serving the site first. */
  environments: z.array(siteEnvironmentSchema),
  features: siteFeaturesSchema,
});

const liveCheckSchema = z.object({
  /** Id sent to the live servers, which show it on `/_intlayer/health`. */
  checkId: z.string(),
  /** `intlayer live` servers of the environment connected to the backend. */
  serverCount: z.number(),
});

const siteFlagsSchema = z.object({
  flags: z.array(flagSchema),
  /**
   * Proof that the caller can read this response, sent back as a bearer to
   * change a flag. `null` when the user may not.
   */
  writeToken: z.nullable(z.string()),
  /**
   * Why there is no token: an administrator of the platform reads the projects
   * of its customers, a reviewer reads the projects shared with them.
   */
  readOnlyReason: z.nullable(z.enum(['platformAdmin', 'reviewer', 'role'])),
});

const siteExperimentSchema = z.object({
  key: z.string(),
  name: z.string(),
  status: z.enum(['draft', 'running', 'paused', 'completed', 'archived']),
  flagKey: z.string(),
  arms: z.array(
    z.object({
      value: flagValueSchema,
      weight: z.number(),
      isControl: z.boolean(),
    })
  ),
});

const siteTableSchema = z.object({
  name: z.string(),
  recordCount: z.number(),
  /** Whether visitors can read some of its records from the browser. */
  isPublic: z.boolean(),
});

/** Visits of one page, every language together, without those of the team. */
const sitePageStatsSchema = z.object({
  /** Path without its locale. */
  path: z.string(),
  /** Length of the window, today included. */
  days: z.number(),
  views: z.number(),
  /** Views of the window before, `null` when it was not fully collected. */
  previousViews: z.nullable(z.number()),
  /** Visits that went through the page. */
  visits: z.number(),
  /** Visits on the page over the last 30 minutes. */
  activeVisits: z.number(),
  /** One point a day, oldest first. */
  series: z.array(z.object({ day: z.string(), views: z.number() })),
  /** Most viewed first. */
  byLocale: z.array(z.object({ locale: z.string(), views: z.number() })),
});

const projectParamsSchema = z.object({ projectId: z.string() });

const environmentQuerySchema = z.object({
  /** Production when omitted. */
  environmentId: z.optional(z.string()),
});

/**
 * REST contract of the `/api/site-features` routes: what the browser extension
 * needs to test the Intlayer features of a site. The project is a parameter,
 * since it is not always the one selected in Studio.
 */
export const siteFeaturesContract = defineRouteGroup({
  prefix: '/api/site-features',
  tag: 'Site features',
  routes: {
    getSiteProjects: defineRoute({
      method: 'GET',
      path: '/',
      summary:
        'Projects of the user covering a site, and the features they use',
      schemas: {
        querystring: z.object({
          url: z.string(),
          /** Access keys found on the site, separated by commas. */
          clientIds: z.optional(z.string().check(z.maxLength(512))),
        }),
        response: { 200: responseDataSchema(z.array(siteProjectSchema)) },
      },
    }),
    getSitePageStats: defineRoute({
      method: 'GET',
      path: '/:projectId/page-stats',
      summary: 'Visits of one page of a site over the last 30 days',
      schemas: {
        params: projectParamsSchema,
        querystring: z.extend(environmentQuerySchema, {
          /** Path of the page, without its query. */
          path: z.string().check(z.maxLength(2048)),
        }),
        response: { 200: responseDataSchema(sitePageStatsSchema) },
      },
    }),
    // GET: nothing is stored
    startLiveCheck: defineRoute({
      method: 'GET',
      path: '/:projectId/live-check',
      summary: 'Send a check id to the `intlayer live` servers of a project',
      schemas: {
        params: projectParamsSchema,
        querystring: environmentQuerySchema,
        response: { 200: responseDataSchema(liveCheckSchema) },
      },
    }),
    getSiteFlags: defineRoute({
      method: 'GET',
      path: '/:projectId/flags',
      summary: 'Feature flags of a project, with a token to change them',
      schemas: {
        params: projectParamsSchema,
        querystring: environmentQuerySchema,
        response: { 200: responseDataSchema(siteFlagsSchema) },
      },
    }),
    updateSiteFlagValue: defineRoute({
      method: 'PUT',
      path: '/:projectId/flags/:flagKey/value',
      summary: 'Change the value of a feature flag (bearer: `writeToken`)',
      schemas: {
        params: z.extend(projectParamsSchema, { flagKey: z.string() }),
        querystring: environmentQuerySchema,
        body: z.object({ value: flagValueSchema }),
        response: { 200: responseDataSchema(flagSchema) },
      },
    }),
    getSiteExperiments: defineRoute({
      method: 'GET',
      path: '/:projectId/experiments',
      summary: 'Experiments of a project and their arms',
      schemas: {
        params: projectParamsSchema,
        querystring: environmentQuerySchema,
        response: { 200: responseDataSchema(z.array(siteExperimentSchema)) },
      },
    }),
    getSiteTables: defineRoute({
      method: 'GET',
      path: '/:projectId/tables',
      summary: 'Database tables of a project and their record count',
      schemas: {
        params: projectParamsSchema,
        querystring: environmentQuerySchema,
        response: { 200: responseDataSchema(z.array(siteTableSchema)) },
      },
    }),
  },
});

/** Route definitions of the `/api/site-features` group, by name. */
export type SiteFeaturesRoutes = (typeof siteFeaturesContract)['routes'];

export type SiteFeatures = z.output<typeof siteFeaturesSchema>;
export type SiteFeature = keyof SiteFeatures;
export type SiteEnvironment = z.output<typeof siteEnvironmentSchema>;
export type SiteProject = z.output<typeof siteProjectSchema>;
export type SitePageStats = z.output<typeof sitePageStatsSchema>;
export type LiveCheck = z.output<typeof liveCheckSchema>;
export type SiteFlags = z.output<typeof siteFlagsSchema>;
export type FlagsReadOnlyReason = NonNullable<SiteFlags['readOnlyReason']>;
export type SiteExperiment = z.output<typeof siteExperimentSchema>;
export type SiteTable = z.output<typeof siteTableSchema>;

export type SiteProjectParams = RouteParams<SiteFeaturesRoutes['getSiteFlags']>;
export type UpdateSiteFlagValueParams = RouteParams<
  SiteFeaturesRoutes['updateSiteFlagValue']
>;
export type UpdateSiteFlagValueBody = RouteBodyInput<
  SiteFeaturesRoutes['updateSiteFlagValue']
>;
export type GetSiteProjectsResult = ResponseData<SiteProject[]>;
export type GetSitePageStatsResult = ResponseData<SitePageStats>;
export type StartLiveCheckResult = ResponseData<LiveCheck>;
export type GetSiteFlagsResult = ResponseData<SiteFlags>;
export type UpdateSiteFlagValueResult = ResponseData<
  z.output<typeof flagSchema>
>;
export type GetSiteExperimentsResult = ResponseData<SiteExperiment[]>;
export type GetSiteTablesResult = ResponseData<SiteTable[]>;
