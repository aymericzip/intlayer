import { getInstanceServices } from '@controllers/instance.controller';
import { instanceContract } from '@intlayer/backend-contract/instance';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const instanceRoute = instanceContract.prefix;

export const instanceRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, instanceContract, {
    getInstanceServices,
  });
};
