import {
  getSiteExperiments,
  getSiteFlags,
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
    startLiveCheck,
    getSiteFlags,
    updateSiteFlagValue,
    getSiteExperiments,
    getSiteTables,
  });
};
