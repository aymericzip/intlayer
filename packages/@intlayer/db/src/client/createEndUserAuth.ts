import { createOperationBuilders } from './batchOperations';
import type { EndUserWriteClientContext } from './createEndUserWriteClient';
import {
  createEndUserTokenProvider,
  type EndUserAuthOptions,
  type EndUserTokenProvider,
} from './endUserToken';
import type { DBClient } from './types';

/** Write methods of the browser client with an end-user token. */
export type BrowserWriteMethods = {
  /**
   * Write method `operation` of `table`, `undefined` when it stays on the
   * server (variants).
   */
  getMethod: (table: string, operation: string) => unknown;
  /** `db.batch()`, checked by the backend operation by operation. */
  batch: DBClient['batch'];
};

/** End-user authentication of `createDB()`, built by {@link createEndUserAuth}. */
export type EndUserAuth = EndUserTokenProvider & {
  /**
   * Write methods of the browser client, over the write path loaded on the
   * first write.
   *
   * @param getContext - Adapter or backend options, read on first write.
   */
  createWriteMethods: (
    getContext: () => EndUserWriteClientContext
  ) => BrowserWriteMethods;
};

/** Record writes an `owner` rule can allow; variants stay on the server. */
const END_USER_WRITE_METHODS = new Set([
  'insert',
  'insertMany',
  'update',
  'delete',
]);

/** Table client of the write path, indexed by method name. */
type WritableTableClient = Record<
  string,
  (...methodArguments: unknown[]) => Promise<unknown>
>;

/**
 * Signs the browser and native client in as an end user (spec §9.7). Each
 * request carries the user's token next to the public token; reads return the
 * user's own records with every field, and writes follow the `owner` rule of
 * each table. Ignored on the server, whose access key has every right.
 *
 * Writes load on the first write: applications that never import this
 * function ship the reads alone.
 *
 * ```ts
 * export const db = createDB({
 *   auth: createEndUserAuth({ getToken: () => authClient.getToken() }),
 * });
 * ```
 *
 * @param options - Source of the end-user token.
 */
export const createEndUserAuth = (
  options: EndUserAuthOptions
): EndUserAuth => ({
  ...createEndUserTokenProvider(options),

  createWriteMethods: (getContext) => {
    let writeClient: Promise<DBClient> | undefined;
    const operationBuilders = new Map<
      string,
      ReturnType<typeof createOperationBuilders>
    >();

    const loadWriteClient = (): Promise<DBClient> => {
      writeClient ??= import('./createEndUserWriteClient').then(
        ({ createEndUserWriteClient }) =>
          createEndUserWriteClient(getContext()),
        (error: unknown) => {
          // A chunk that failed to load is requested again on the next write
          writeClient = undefined;
          throw error;
        }
      );

      return writeClient;
    };

    return {
      getMethod: (table, operation) => {
        if (END_USER_WRITE_METHODS.has(operation)) {
          return async (...writeArguments: unknown[]): Promise<unknown> => {
            const writeClientTables =
              (await loadWriteClient()) as unknown as Record<
                string,
                WritableTableClient
              >;

            return writeClientTables[table]![operation]!(...writeArguments);
          };
        }

        // `*Operation` builders stay synchronous: no loading
        if (!operationBuilders.has(table)) {
          operationBuilders.set(table, createOperationBuilders(table));
        }
        const tableBuilders = operationBuilders.get(table)!;

        return Object.hasOwn(tableBuilders, operation)
          ? tableBuilders[operation as keyof typeof tableBuilders]
          : undefined;
      },

      batch: async (operations) => (await loadWriteClient()).batch(operations),
    };
  },
});
