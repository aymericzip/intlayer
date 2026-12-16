import { streamDatabaseEvents } from '@controllers/databaseEvents.controller';
import {
  controlJob,
  getJob,
  getJobs,
  getOrganizationStorage,
} from '@controllers/databaseJob.controller';
import {
  deleteRecord,
  deleteRecords,
  deleteRecordVariant,
  exportRecords,
  getRecord,
  getRecordReferences,
  getRecordVariants,
  getTableVariants,
  importRecords,
  insertRecords,
  promoteRecordVariant,
  queryRecords,
  runBatch,
  runTableVariantAction,
  translateRecords,
  updateRecord,
  upsertRecordVariant,
} from '@controllers/databaseRecord.controller';
import {
  closePreviousVersion,
  controlMigration,
  finishMigration,
  getMigrationRecords,
  writeMigrationRecords,
  deleteTable,
  getEnvironmentsOverview,
  getMigrations,
  getPublicToken,
  getTable,
  getTables,
  getTableVersions,
  pushSchemas,
  rotatePublicToken,
  truncateTable,
} from '@controllers/databaseSchema.controller';
import {
  deleteOwnedRecord,
  getPublicRecord,
  insertOwnedRecords,
  queryPublicRecords,
  runOwnedBatch,
  updateOwnedRecord,
} from '@controllers/publicDatabase.controller';
import {
  databaseContract,
  organizationStorageContract,
  publicDatabaseContract,
} from '@intlayer/backend-contract/database';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import { analyticsIngestLimiter } from '@utils/rateLimiter';
import type { FastifyInstance } from 'fastify';

/** Largest body of a database route: an import or a batch of records. */
const DATABASE_BODY_LIMIT_BYTES = 20 * 1024 * 1024;

export const databaseRoute = databaseContract.prefix;

/** Routes of Intlayer Database for the CMS, the CLI and the server SDK (spec §10.1). */
export const databaseRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, databaseContract, {
    pushSchemas,
    getTables,
    getTable,
    getTableVersions,
    closePreviousVersion,
    truncateTable,
    deleteTable,
    getMigrations,
    controlMigration,
    getMigrationRecords,
    writeMigrationRecords,
    finishMigration,
    getEnvironmentsOverview,
    streamEvents: streamDatabaseEvents,
    getPublicToken,
    rotatePublicToken,
    getJobs,
    getJob,
    controlJob,
    runBatch: {
      handler: runBatch,
      options: { bodyLimit: DATABASE_BODY_LIMIT_BYTES },
    },
    queryRecords,
    getRecord,
    insertRecords: {
      handler: insertRecords,
      options: { bodyLimit: DATABASE_BODY_LIMIT_BYTES },
    },
    updateRecord,
    deleteRecord,
    deleteRecords,
    getRecordReferences,
    getRecordVariants,
    upsertRecordVariant,
    deleteRecordVariant,
    promoteRecordVariant,
    getTableVariants,
    runTableVariantAction,
    translateRecords,
    exportRecords,
    importRecords: {
      handler: importRecords,
      options: { bodyLimit: DATABASE_BODY_LIMIT_BYTES },
    },
  });
};

export const organizationStorageRoute = organizationStorageContract.prefix;

/** Storage of the session organization (spec §6.6). */
export const organizationStorageRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, organizationStorageContract, {
    getOrganizationStorage,
  });
};

export const publicDatabaseRoute = publicDatabaseContract.prefix;

/** Every public database route is rate limited per IP (spec §10.2.6). */
const publicRouteOptions = { config: { rateLimit: analyticsIngestLimiter } };

/**
 * Routes of the public token and of end users (spec §10.2.6, §10.2.8): reads
 * limited by `publicRead`, writes by the `owner` rule.
 */
export const publicDatabaseRouter = async (fastify: FastifyInstance) => {
  registerContractRoutes(fastify, publicDatabaseContract, {
    queryPublicRecords: {
      handler: queryPublicRecords,
      options: publicRouteOptions,
    },
    getPublicRecord: { handler: getPublicRecord, options: publicRouteOptions },
    insertOwnedRecords: {
      handler: insertOwnedRecords,
      options: publicRouteOptions,
    },
    updateOwnedRecord: {
      handler: updateOwnedRecord,
      options: publicRouteOptions,
    },
    deleteOwnedRecord: {
      handler: deleteOwnedRecord,
      options: publicRouteOptions,
    },
    runOwnedBatch: { handler: runOwnedBatch, options: publicRouteOptions },
  });
};
