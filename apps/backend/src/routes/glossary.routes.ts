import {
  addGlossaryTerm,
  deleteGlossaryTerm,
  getGlossary,
  updateGlossaryTerm,
} from '@controllers/glossary.controller';
import { glossaryContract } from '@intlayer/backend-contract/glossary';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import type { FastifyInstance } from 'fastify';

export const glossaryRoute = glossaryContract.prefix;

export const glossaryRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, glossaryContract, {
    getGlossary,
    addGlossaryTerm,
    updateGlossaryTerm,
    deleteGlossaryTerm,
  });
};
