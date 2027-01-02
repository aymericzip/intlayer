import {
  getSiteExperiments,
  getSiteFlags,
  getSitePageStats,
  getSiteProjects,
  getSiteTables,
  startLiveCheck,
  updateSiteFlagValue,
} from '@controllers/siteFeatures.controller';
import { siteFeaturesContract } from '@intlayer/backend-contract/siteFeatures';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const siteFeaturesRoute = siteFeaturesContract.prefix;

export const siteFeaturesRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, siteFeaturesContract, {
    getSiteProjects,
    getSitePageStats,
    startLiveCheck,
    getSiteFlags,
    updateSiteFlagValue,
    getSiteExperiments,
    getSiteTables,
  });
};
