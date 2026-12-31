import {
  checkAnalyticsSetup,
  deleteAnalyticsData,
  getAnalyticsDomains,
  getAnalyticsSetupProjects,
  getAnalyticsAnnotations,
  getAnalyticsAudience,
  getAnalyticsSchema,
  getAnalyticsOverview,
  getContentStats,
  getLiveVisitorFlow,
  getPageFlow,
  getPageMetadata,
  ingestAnalyticsEvents,
  getVisitorAttributes,
  registerTeamDevice,
  runAnalyticsRealtimeReport,
  runAnalyticsReport,
} from '@controllers/analytics.controller';
import {
  addFunnel,
  deleteFunnel,
  getFunnels,
  getFunnelTargets,
  runFunnelReport,
  updateFunnel,
} from '@controllers/analyticsFunnel.controller';
import { analyticsContract } from '@intlayer/backend-contract/analytics';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import {
  analyticsIngestLimiter,
  analyticsSetupCheckLimiter,
} from '@utils/rateLimiter';
import type { FastifyInstance } from 'fastify';

export const analyticsRoute = analyticsContract.prefix;

export const analyticsRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, analyticsContract, {
    // Public ingestion — attributed by the SDK's public browser token
    // (`analytics:ingest` scope), obtained from `POST /api/public/token`. Rate
    // limited per IP: the endpoint is unauthenticated, so it must not be a
    // write amplifier.
    ingestAnalyticsEvents: {
      handler: ingestAnalyticsEvents,
      options: { config: { rateLimit: analyticsIngestLimiter } },
    },
    // Authenticated dashboard reads.
    getAnalyticsOverview,
    getAnalyticsAudience,
    getLiveVisitorFlow,
    getPageFlow,
    getVisitorAttributes,
    getAnalyticsDomains,
    registerTeamDevice,
    getContentStats,
    getPageMetadata,
    getAnalyticsSchema,
    runAnalyticsReport,
    runAnalyticsRealtimeReport,
    getAnalyticsAnnotations,
    getFunnels,
    addFunnel,
    updateFunnel,
    deleteFunnel,
    getFunnelTargets,
    runFunnelReport,
    deleteAnalyticsData,
    getAnalyticsSetupProjects,
    checkAnalyticsSetup: {
      handler: checkAnalyticsSetup,
      options: { config: { rateLimit: analyticsSetupCheckLimiter } },
    },
  });
};
