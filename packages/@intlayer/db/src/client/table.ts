import type {
  DatabaseFunctionsOf,
  DatabaseTableName,
} from '@intlayer/types/module_augmentation';
import type { FunctionCallOptions } from './functions';
import type { FunctionCaller } from './functionsProxy';
import type { DBClient, TableClient } from './types';

/** The operations of a table: other names are functions of the `.db` files. */
export const TABLE_OPERATIONS: Readonly<
  Record<keyof TableClient<DatabaseTableName>, true>
> = {
  get: true,
  list: true,
  normalizeId: true,
  insert: true,
  insertMany: true,
  update: true,
  delete: true,
  insertOperation: true,
  updateOperation: true,
  deleteOperation: true,
  listVariants: true,
  upsertVariant: true,
  promoteVariant: true,
  deleteVariant: true,
};

/** Functions as applications call them, with their arguments and result. */
export type CallableFunctions<Functions> = {
  readonly [Name in keyof Functions]: Functions[Name] extends (
    callArguments: infer CallArguments,
    ...rest: never[]
  ) => Promise<infer Result>
    ? (
        // `{}` accepts a call without arguments
        ...callParameters: {} extends CallArguments
          ? [callArguments?: CallArguments, options?: FunctionCallOptions]
          : [callArguments: CallArguments, options?: FunctionCallOptions]
      ) => Promise<Result>
    : never;
};

/**
 * A named export of `@intlayer/db`: the operations of the table of this name,
 * if any, and the `query` and `mutation` functions defined with this key.
 */
export type DatabaseExport<Key extends string> = CallableFunctions<
  DatabaseFunctionsOf<Key>
> &
  (Key extends DatabaseTableName ? TableClient<Key> : unknown);

/**
 * Builds the `createDatabaseExport` of an environment.
 *
 * @param db - Client running the operations of the tables.
 * @param call - Runs the functions of the `.db` files.
 */
export const createDatabaseExportFactory =
  (db: DBClient, call: FunctionCaller) =>
  /**
   * Export of `@intlayer/db`, called by the generated `.intlayer` entry. It
   * holds no function, only names: a client bundle never grows with the number
   * of functions.
   *
   * @param key - Name of a table, or `key` of a `query` or `mutation`.
   * @param isTable - Whether the schema has a table of this name.
   */
  <Key extends string>(key: Key, isTable: boolean): DatabaseExport<Key> =>
    new Proxy({} as DatabaseExport<Key>, {
      get: (_target, property) => {
        // Not a thenable, and no symbol lookups (inspection, iteration)
        if (typeof property !== 'string' || property === 'then') {
          return undefined;
        }
        if (isTable && Object.hasOwn(TABLE_OPERATIONS, property)) {
          return (db as Record<string, object>)[key]![property as never];
        }

        return (callArguments?: unknown, options: FunctionCallOptions = {}) =>
          call(`${key}.${property}`, callArguments, options);
      },
    });
