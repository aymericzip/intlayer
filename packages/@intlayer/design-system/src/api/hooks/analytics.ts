'use client';

import type {
  VisitorFilter,
  AddFunnelBody,
  AudienceRange,
  DeleteAnalyticsDataBody,
  FunnelRange,
  RunAnalyticsReportBody,
  RunFunnelReportBody,
  UpdateFunnelBody,
} from '@intlayer/backend-contract/analytics';
import { keepPreviousData, useMutation } from '@tanstack/react-query';
import { useAnalyticsAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/**
 * Fetches the audience report for the active project: distinct visitors
 * (today / 7d / window), page views, the evolution series, and locale +
 * country breakdowns.
 *
 * @param range - Rolling window, either a named range (`live`, `1h`, `24h`,
 *   `7d`, `30d`, `90d`, `6mo`, `1y`, `3y`, `all`) or a number of days (default 30).
 * @param options - Extra react-query options.
 * @param visitors - Visitors to keep, everyone but the team by default.
 */
export const useGetAnalyticsAudience = (
  range: AudienceRange | number = 30,
  options?: AppQueryOptions,
  visitors?: VisitorFilter
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'audience', range, visitors],
    queryFn: ({ signal }) =>
      analyticsAPI.getAudience(range, { signal }, visitors),
    // Switching range keeps the previous report on screen while loading
    placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Fetches the averaged page-to-page navigation flow from a starting page.
 *
 * @param range - Rolling window of the report.
 * @param startUrl - Starting page pathname.
 * @param options - Extra react-query options.
 * @param visitors - Visitors to keep, everyone but the team by default.
 */
export const useGetPageFlow = (
  range: AudienceRange,
  startUrl: string,
  options?: AppQueryOptions,
  visitors?: VisitorFilter
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'page-flow', range, startUrl, visitors],
    queryFn: ({ signal }) =>
      analyticsAPI.getPageFlow(range, startUrl, { signal }, visitors),
    // Switching range or start page keeps the previous flow while loading
    placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Fetches the page journey of a visitor from the `live` audience report.
 *
 * @param visitorId - The visitor id; the query is disabled while empty.
 * @param options - Extra react-query options.
 */
export const useGetLiveVisitorFlow = (
  visitorId: string | null,
  options?: AppQueryOptions
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'live-visitor-flow', visitorId],
    queryFn: ({ signal }) =>
      analyticsAPI.getLiveVisitorFlow(visitorId ?? '', { signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    enabled: Boolean(visitorId),
    ...options,
  });
};

/**
 * Fetches per-content exposure totals — "which content is actually shown".
 *
 * @param options - Extra react-query options.
 */
export const useGetContentStats = (options?: AppQueryOptions) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'content-stats'],
    queryFn: ({ signal }) => analyticsAPI.getContentStats({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Fetches page metadata (title and meta description) for a given page URL.
 * The result is cached for a long time (24h).
 *
 * @param url - The page URL or pathname.
 * @param options - Extra react-query options.
 */
export const useGetPageMetadata = (url: string, options?: AppQueryOptions) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'page-metadata', url],
    queryFn: ({ signal }) => analyticsAPI.getPageMetadata(url, { signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    enabled: Boolean(url),
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
    gcTime: 1000 * 60 * 60 * 24 * 7, // 7 days
    ...options,
  });
};

/**
 * Runs an aggregated analytics report (metrics by dimensions over date
 * ranges) for the active project.
 *
 * @param body - Date ranges, dimensions, metrics, filters, order, paging.
 * @param options - Extra react-query options.
 */
export const useGetAnalyticsReport = (
  body: RunAnalyticsReportBody,
  options?: AppQueryOptions
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'report', body],
    queryFn: ({ signal }) => analyticsAPI.runReport(body, { signal }),
    // Switching range or filter keeps the previous report while loading
    placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Visits the application of the active project to check it sends analytics
 * events. Can take up to a minute.
 */
export const useCheckAnalyticsSetup = () => {
  const analyticsAPI = useAnalyticsAPI();

  return useMutation({
    mutationKey: ['analytics', 'setup-check'],
    mutationFn: () => analyticsAPI.checkSetup(),
  });
};

/**
 * Fetches the attributes the signed-in users had over the last 90 days, to
 * filter the reports by.
 *
 * @param options - Extra react-query options.
 */
export const useGetVisitorAttributes = (options?: AppQueryOptions) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'visitor-attributes'],
    queryFn: ({ signal }) => analyticsAPI.getVisitorAttributes({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Fetches the domains visited over the last 90 days, to filter the reports.
 *
 * @param options - Extra react-query options.
 */
export const useGetAnalyticsDomains = (options?: AppQueryOptions) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'domains'],
    queryFn: ({ signal }) => analyticsAPI.getDomains({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Leaves the visits of the current device out of the statistics of the
 * projects of the user. Asked once per page load, silently: a query, as a
 * failed mutation shows an error.
 *
 * @param getDeviceSignature - Reads the traits of the device, as the SDK does.
 * @param options - Extra react-query options.
 */
export const useRegisterTeamDevice = (
  getDeviceSignature: () => Promise<string | undefined>,
  options?: AppQueryOptions
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'team-device'],
    queryFn: async () =>
      analyticsAPI.registerTeamDevice(await getDeviceSignature()),
    requireUser: true,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...options,
  });
};

/** Query key of the saved funnels. */
const FUNNELS_QUERY_KEY = ['analytics', 'funnels'];

/**
 * Fetches the saved funnels of the active project.
 *
 * @param options - Extra react-query options.
 */
export const useGetFunnels = (options?: AppQueryOptions) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: FUNNELS_QUERY_KEY,
    queryFn: ({ signal }) => analyticsAPI.getFunnels({ signal }),
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Fetches the pages (without their locale prefix) and the goals a funnel step
 * can use.
 *
 * @param range - Rolling window they were seen in.
 * @param options - Extra react-query options.
 */
export const useGetFunnelTargets = (
  range: FunnelRange,
  options?: AppQueryOptions
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'funnel-targets', range],
    queryFn: ({ signal }) => analyticsAPI.getFunnelTargets(range, { signal }),
    placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Computes the conversion of the visits through ordered steps, saved or not.
 *
 * @param body - Steps, window, and language or country to limit it to. The
 *   query is disabled without a step.
 * @param options - Extra react-query options.
 */
export const useGetFunnelReport = (
  body: RunFunnelReportBody,
  options?: AppQueryOptions
) => {
  const analyticsAPI = useAnalyticsAPI();

  return useAppQuery({
    queryKey: ['analytics', 'funnel-report', body],
    queryFn: ({ signal }) => analyticsAPI.runFunnelReport(body, { signal }),
    // Moving a step keeps the previous figures while loading
    placeholderData: keepPreviousData,
    requireUser: true,
    requireOrganization: true,
    requireProject: true,
    // Only when off: `enabled: true` would skip the session gate
    ...(body.steps.length === 0 && { enabled: false }),
    ...options,
  });
};

/** Saves a new funnel. */
export const useAddFunnel = () => {
  const analyticsAPI = useAnalyticsAPI();

  return useMutation({
    mutationKey: [...FUNNELS_QUERY_KEY, 'add'],
    mutationFn: (body: AddFunnelBody) => analyticsAPI.addFunnel(body),
    meta: {
      signal: 'funnel_created',
      invalidateQueries: [FUNNELS_QUERY_KEY],
    },
  });
};

/** Renames a funnel or changes its steps. */
export const useUpdateFunnel = () => {
  const analyticsAPI = useAnalyticsAPI();

  return useMutation({
    mutationKey: [...FUNNELS_QUERY_KEY, 'update'],
    mutationFn: ({
      funnelId,
      body,
    }: {
      funnelId: string;
      body: UpdateFunnelBody;
    }) => analyticsAPI.updateFunnel(funnelId, body),
    meta: {
      signal: 'funnel_updated',
      invalidateQueries: [FUNNELS_QUERY_KEY],
    },
  });
};

/** Deletes a funnel. */
export const useDeleteFunnel = () => {
  const analyticsAPI = useAnalyticsAPI();

  return useMutation({
    mutationKey: [...FUNNELS_QUERY_KEY, 'delete'],
    mutationFn: (funnelId: string) => analyticsAPI.deleteFunnel(funnelId),
    meta: {
      signal: 'funnel_deleted',
      invalidateQueries: [FUNNELS_QUERY_KEY],
    },
  });
};

/** Permanently deletes collected analytics data of the active project. */
export const useDeleteAnalyticsData = () => {
  const analyticsAPI = useAnalyticsAPI();

  return useMutation({
    mutationKey: ['analytics', 'delete-data'],
    mutationFn: (body: DeleteAnalyticsDataBody) =>
      analyticsAPI.deleteData(body),
    meta: {
      signal: 'analytics_data_deleted',
      invalidateQueries: [['analytics'], ['experiments']],
    },
  });
};
