import {
  createContentFlag,
  deleteFlag,
  getFlags,
  pushFlagDeclarations,
  updateFlagRules,
  updateFlagValue,
} from '@controllers/flag.controller';
import { flagContract } from '@intlayer/backend-contract/flag';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const flagRoute = flagContract.prefix;

export const flagRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, flagContract, {
    getFlags,
    pushFlagDeclarations,
    updateFlagValue,
    updateFlagRules,
    createContentFlag,
    deleteFlag,
  });
};
