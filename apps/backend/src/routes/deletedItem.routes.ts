import { restoreDeletedItem } from '@controllers/deletedItem.controller';
import { deletedItemContract } from '@intlayer/backend-contract/deletedItem';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const deletedItemRoute = deletedItemContract.prefix;

export const deletedItemRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, deletedItemContract, { restoreDeletedItem });
};
