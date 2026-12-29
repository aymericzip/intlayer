/**
 * `@intlayer/db`, server implementation (Node, edge, React Server Components).
 * Client bundles resolve `./index.browser.ts` through the `browser` condition.
 */
import { createFunctionFactory } from './client/functions';
import type { DBClient, ReadonlyDBClient } from './client/types';
import { db } from './table';

/** One export per table and per key of the `.db` functions. */
export * from '@intlayer/entry/db-tables';

/**
 * Declares a read-only function: its handler receives a `db` without writes.
 * `key` is the export it is called on: `cartLine.getCart()`.
 *
 * @example
 * ```ts
 * export const getCart = query({
 *   key: 'cartLine',
 *   validation: { ownerId: z.string() },
 *   handler: async ({ db, locale }, { ownerId }) =>
 *     db.cartLine.list({ where: { ownerId }, locale }),
 * });
 * ```
 */
export const query = createFunctionFactory<ReadonlyDBClient, 'query'>(
  'query',
  () => db
);

/**
 * Declares a function that writes. No implicit transaction in V1: use
 * `db.batch()` for atomic writes.
 *
 * @example
 * ```ts
 * export const addToCart = mutation({
 *   key: 'cartLine',
 *   validation: { ownerId: z.string(), itemId: id('item'), quantity: z.number().int().min(1).default(1) },
 *   handler: async ({ db }, { ownerId, itemId, quantity }) =>
 *     db.cartLine.insert({ ownerId, itemId, quantity }),
 * });
 * ```
 */
export const mutation = createFunctionFactory<DBClient, 'mutation'>(
  'mutation',
  () => db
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
export { configureDB } from './client/defaultClient';
export type { DBFunctionsOptions } from './client/functionsProxy';
export { configureDBFunctions } from './client/serverFunctions';
export type { DatabaseExport } from './client/table';
export { db };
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
