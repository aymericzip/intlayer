import { auditGetHandler } from '@controllers/audit.controller';
import {
  cancelRecursiveAudit,
  discoverUrls,
  getRecursiveAuditStatus,
  pauseRecursiveAudit,
  resumeRecursiveAudit,
  startRecursiveAudit,
} from '@controllers/recursiveAudit.controller';
import {
  getScannedHostHandler,
  getScannedHostsHandler,
  getTechnologyUsageHandler,
  reportHostDetectionHandler,
} from '@controllers/scannedHost.controller';
import { scanContract } from '@intlayer/backend-contract/scan';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import { analyticsIngestLimiter, scanLimiter } from '@utils/rateLimiter';
import type { FastifyInstance } from 'fastify';

export const auditRoute = scanContract.prefix;

/** Options of the routes that open a browser or crawl a site. */
const scanRouteOptions = { config: { rateLimit: scanLimiter } };

export const auditRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, scanContract, {
    scan: { handler: auditGetHandler, options: scanRouteOptions },
    // Signed in only (checked in the handler)
    getTechnologyUsage: getTechnologyUsageHandler,
    getScannedHosts: getScannedHostsHandler,
    getScannedHost: getScannedHostHandler,
    // Public (Chrome extension): rate limited per IP
    reportHostDetection: {
      handler: reportHostDetectionHandler,
      options: { config: { rateLimit: analyticsIngestLimiter } },
    },
    discoverUrls: { handler: discoverUrls, options: scanRouteOptions },
    startRecursive: {
      handler: startRecursiveAudit,
      options: scanRouteOptions,
    },
    getRecursiveStatus: getRecursiveAuditStatus,
    cancelRecursive: cancelRecursiveAudit,
    pauseRecursive: pauseRecursiveAudit,
    resumeRecursive: {
      handler: resumeRecursiveAudit,
      options: scanRouteOptions,
    },
  });
};
