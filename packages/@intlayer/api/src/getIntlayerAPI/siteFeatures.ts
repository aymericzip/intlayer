import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import type {
  GetSiteExperimentsResult,
  GetSiteFlagsResult,
  GetSitePageStatsResult,
  GetSiteProjectsResult,
  GetSiteTablesResult,
  SiteFeaturesRoutes,
  StartLiveCheckResult,
  siteFeaturesContract,
  UpdateSiteFlagValueResult,
} from '@intlayer/backend-contract/siteFeatures';
import type { CustomIntlayerConfig } from '@intlayer/types/config';
import type { FlagValue } from '@intlayer/types/flag';
import { type FetcherOptions, fetcher } from '../fetcher';
import { getBackendURL } from '../getBackendURL';

/** Prefix of the routes, checked against the backend contract. */
const siteFeaturesGroup = {
  prefix: '/api/site-features',
} as const satisfies Pick<typeof siteFeaturesContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const siteFeaturesEndpoints = {
  getSiteProjects: { method: 'GET', path: '/' },
  getSitePageStats: { method: 'GET', path: '/:projectId/page-stats' },
  startLiveCheck: { method: 'GET', path: '/:projectId/live-check' },
  getSiteFlags: { method: 'GET', path: '/:projectId/flags' },
  updateSiteFlagValue: {
    method: 'PUT',
    path: '/:projectId/flags/:flagKey/value',
  },
  getSiteExperiments: { method: 'GET', path: '/:projectId/experiments' },
  getSiteTables: { method: 'GET', path: '/:projectId/tables' },
} as const satisfies RouteEndpoints<SiteFeaturesRoutes>;

/** Project environment a request is about. */
export type SiteScope = {
  projectId: string;
  /** `null` for production. */
  environmentId: string | null;
};

/** Requests testing the Intlayer features of a site (browser extension). */
export const getSiteFeaturesAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: Pick<CustomIntlayerConfig, 'auth' | 'studio'>
) => {
  const backendURL = getBackendURL(intlayerConfig);

  /** Reads a route of a project environment. */
  const getScopeData = <Result>(
    endpoint:
      | 'getSitePageStats'
      | 'startLiveCheck'
      | 'getSiteFlags'
      | 'getSiteExperiments'
      | 'getSiteTables',
    { projectId, environmentId }: SiteScope,
    otherOptions: FetcherOptions,
    params: { path?: string } = {}
  ): Promise<Result> =>
    fetcher<Result>(
      buildRouteURL(
        backendURL,
        siteFeaturesGroup,
        siteFeaturesEndpoints[endpoint],
        { projectId }
      ),
      authAPIOptions,
      otherOptions,
      {
        cache: 'no-store',
        params: { ...params, environmentId: environmentId ?? undefined },
      }
    );

  return {
    /**
     * Lists the projects of the user covering a site, with their features.
     * @param site.url - Origin of the site.
     * @param site.clientIds - Access keys found on the site: the project that
     * owns one of them wins over those covering the domain.
     */
    getSiteProjects: (
      { url, clientIds = [] }: { url: string; clientIds?: string[] },
      otherOptions: FetcherOptions = {}
    ) =>
      fetcher<GetSiteProjectsResult>(
        buildRouteURL(
          backendURL,
          siteFeaturesGroup,
          siteFeaturesEndpoints.getSiteProjects
        ),
        authAPIOptions,
        otherOptions,
        {
          cache: 'no-store',
          params: { url, clientIds: clientIds.join(',') || undefined },
        }
      ),

    /**
     * Reads the visits of one page over the last 30 days.
     * @param scope.path - Path of the page, without its query.
     */
    getSitePageStats: (
      { path, ...scope }: SiteScope & { path: string },
      otherOptions: FetcherOptions = {}
    ) =>
      getScopeData<GetSitePageStatsResult>(
        'getSitePageStats',
        scope,
        otherOptions,
        { path }
      ),

    /** Sends a check id to the `intlayer live` servers of a project. */
    startLiveCheck: (scope: SiteScope, otherOptions: FetcherOptions = {}) =>
      getScopeData<StartLiveCheckResult>('startLiveCheck', scope, otherOptions),

    /** Lists the feature flags, with the token to change them. */
    getSiteFlags: (scope: SiteScope, otherOptions: FetcherOptions = {}) =>
      getScopeData<GetSiteFlagsResult>('getSiteFlags', scope, otherOptions),

    /** Lists the experiments and their arms. */
    getSiteExperiments: (scope: SiteScope, otherOptions: FetcherOptions = {}) =>
      getScopeData<GetSiteExperimentsResult>(
        'getSiteExperiments',
        scope,
        otherOptions
      ),

    /** Lists the database tables. */
    getSiteTables: (scope: SiteScope, otherOptions: FetcherOptions = {}) =>
      getScopeData<GetSiteTablesResult>('getSiteTables', scope, otherOptions),

    /**
     * Changes the value of a feature flag.
     * @param writeToken - Token received with the flags.
     */
    updateSiteFlagValue: (
      { projectId, environmentId }: SiteScope,
      { flagKey, value }: { flagKey: string; value: FlagValue },
      writeToken: string,
      otherOptions: FetcherOptions = {}
    ) =>
      fetcher<UpdateSiteFlagValueResult>(
        buildRouteURL(
          backendURL,
          siteFeaturesGroup,
          siteFeaturesEndpoints.updateSiteFlagValue,
          { projectId, flagKey }
        ),
        authAPIOptions,
        otherOptions,
        {
          method: siteFeaturesEndpoints.updateSiteFlagValue.method,
          headers: { Authorization: `Bearer ${writeToken}` },
          params: { environmentId: environmentId ?? undefined },
          body: { value },
        }
      ),
  };
};
