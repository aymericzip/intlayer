import {
  addExperiment,
  deleteExperiment,
  deleteExperimentResults,
  duplicateExperiment,
  getExperiment,
  getExperimentHistory,
  getExperimentResults,
  getExperiments,
  preflightExperiment,
  promoteExperiment,
  transitionExperiment,
  updateExperiment,
} from '@controllers/experiment.controller';
import { experimentContract } from '@intlayer/backend-contract/experiment';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const experimentRoute = experimentContract.prefix;

export const experimentRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, experimentContract, {
    getExperiments,
    getExperiment,
    addExperiment,
    updateExperiment,
    deleteExperiment,
    transitionExperiment,
    duplicateExperiment,
    getExperimentResults,
    deleteExperimentResults,
    getExperimentHistory,
    preflightExperiment,
    promoteExperiment,
  });
};
