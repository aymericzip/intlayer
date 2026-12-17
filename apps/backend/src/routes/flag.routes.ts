import {
  deleteFlag,
  getFlags,
  pushFlagDeclarations,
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
    deleteFlag,
  });
};
