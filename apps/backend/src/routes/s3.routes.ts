import { getS3Object } from '@controllers/s3.controller';
import { s3Contract } from '@intlayer/backend-contract/s3';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const s3Route = s3Contract.prefix;

export const s3Router = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, s3Contract, {
    getS3Object,
  });
};
