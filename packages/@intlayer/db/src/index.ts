/**
 * `@intlayer/db`, server implementation (Node, edge, React Server Components).
 * Client bundles resolve `./index.browser.ts` through the `browser` condition.
 */
import { createDB } from './client/createDB';
import { createFunctionFactory } from './client/functions';
import type { DBClient, ReadonlyDBClient } from './client/types';

/** Default client of `query` and `mutation`, created on first call. */
let defaultClient: DBClient | undefined;

const getDefaultClient = (): DBClient => {
  defaultClient ??= createDB();

  return defaultClient;
};

/**
 * Declares a read-only function: its handler receives a `db` without writes.
 *
 * @example
 * ```ts
 * export const getCart = query({
 *   validation: { ownerId: z.string() },
 *   handler: async ({ db, locale }, { ownerId }) =>
 *     db.cartLine.list({ where: { ownerId }, locale }),
 * });
 * ```
 */
export const query = createFunctionFactory<ReadonlyDBClient>(
  'query',
  getDefaultClient
);

/**
 * Declares a function that writes. No implicit transaction in V1: use
 * `db.batch()` for atomic writes.
 *
 * @example
 * ```ts
 * export const addToCart = mutation({
 *   validation: { ownerId: z.string(), itemId: id('item'), quantity: z.number().int().min(1).default(1) },
 *   handler: async ({ db }, { ownerId, itemId, quantity }) =>
 *     db.cartLine.insert({ ownerId, itemId, quantity }),
 * });
 * ```
 */
export const mutation = createFunctionFactory<DBClient>(
  'mutation',
  getDefaultClient
);

export { createIntlayerAdapter } from './adapters/createIntlayerAdapter';
export type {
  AuthorizationHeaders,
  IntlayerAdapterOptions,
} from './adapters/createBackendRequester';
export {
  type CreateDBOptions,
  createDB,
  createServerConnection,
  type ServerConnection,
  type ServerConnectionOptions,
} from './client/createDB';
export type {
  DatabaseFunctions,
  DBFunctionsOptions,
} from './client/functionsProxy';
export { configureDBFunctions, functions } from './client/serverFunctions';
export {
  createEndUserAuth,
  type EndUserAuth,
} from './client/createEndUserAuth';
export type { EndUserAuthOptions } from './client/endUserToken';
export type * from './client/functions';
export {
  type PushDatabaseTablesOptions,
  type PushDatabaseTablesResult,
  type PushedTableReport,
  pushDatabaseTables,
} from './client/pushDatabaseTables';
export type { DefaultVariantOption } from './client/resolveDefaultVariant';
export type * from './client/types';
export type {
  AdapterCapabilities,
  BatchOperation,
  BatchOperationResult,
  BatchResult,
  DataAdapter,
  IncludedRelation,
  IncludeOptions,
  IncludeRelationOptions,
  ReadOptions,
  RecordActor,
  RecordPage,
  RecordQuery,
  StorageAdapter,
  StoredRecord,
  StoredVariant,
} from './core/adapter';
export {
  DatabaseError,
  type DatabaseErrorCode,
  type DatabaseErrorDetails,
  isDatabaseError,
} from './core/DatabaseError';
export type { Id } from './core/ids';
export type { LocalizedValue, TranslationStatus } from './core/translations';
export type { RecordVariantChain, RecordVariantValue } from './core/variants';
