import type { DataAdapter, WriteOptions } from '../core/adapter';
import { DatabaseError } from '../core/DatabaseError';
import type { PlainObject } from '../core/paths';
import {
  createOperationBuilders,
  getOperationPayload,
  toWriteOptions,
} from './batchOperations';
import {
  createTableReader,
  createTablesProxy,
  type TableReaderContext,
  toResultRecord,
} from './createTableReader';
import type {
  DatabaseOperation,
  DatabaseOperationResult,
  DatabaseTableName,
  DBClient,
  TableClient,
} from './types';

/** Kind of write checked by {@link DatabaseClientContext.validateWrite}. */
export type WriteKind = 'insert' | 'update' | 'variant';

/** Dependencies of {@link createDatabaseClient}. */
export type DatabaseClientContext = TableReaderContext & {
  adapter: DataAdapter;
  /** Validates (and transforms) written data with the local zod schema. */
  validateWrite?: (
    table: string,
    data: PlainObject,
    kind: WriteKind
  ) => Promise<PlainObject>;
};

/**
 * Builds the client of one table on top of an adapter.
 *
 * @param table - Table name.
 * @param context - Adapter, default variant and validation.
 */
const createTableClient = (
  table: string,
  context: DatabaseClientContext
): TableClient<DatabaseTableName> => {
  const { adapter } = context;

  const validate = async (
    data: PlainObject,
    kind: WriteKind
  ): Promise<PlainObject> =>
    context.validateWrite ? context.validateWrite(table, data, kind) : data;

  const tableClient = {
    ...createTableReader(table, context),

    insert: async (data: PlainObject, options?: WriteOptions) => {
      const [recordId] = await adapter.insertRecords(
        table,
        [await validate(data, 'insert')],
        toWriteOptions(options)
      );

      if (!recordId) {
        throw new DatabaseError('BACKEND_ERROR', { table }, 'No id returned.');
      }

      return recordId;
    },

    insertMany: async (records: PlainObject[], options?: WriteOptions) => {
      const validatedRecords = await Promise.all(
        records.map((data) => validate(data, 'insert'))
      );

      return adapter.insertRecords(
        table,
        validatedRecords,
        toWriteOptions(options)
      );
    },

    update: async (
      recordId: string,
      patch: PlainObject,
      options: Record<string, unknown> = {}
    ) =>
      toResultRecord(
        await adapter.updateRecord(
          table,
          recordId,
          await validate(patch, 'update'),
          options
        )
      ),

    delete: async (recordId: string) =>
      (await adapter.deleteRecords(table, [recordId])) > 0,

    ...createOperationBuilders(table),

    listVariants: (recordId: string) => adapter.listVariants(table, recordId),

    upsertVariant: async (
      recordId: string,
      variant: Parameters<DataAdapter['upsertVariant']>[2],
      data: PlainObject,
      options?: WriteOptions
    ) =>
      adapter.upsertVariant(
        table,
        recordId,
        variant,
        await validate(data, 'variant'),
        toWriteOptions(options)
      ),

    promoteVariant: async (
      recordId: string,
      variant: Parameters<DataAdapter['promoteVariant']>[2]
    ) => toResultRecord(await adapter.promoteVariant(table, recordId, variant)),

    deleteVariant: (
      recordId: string,
      variant: Parameters<DataAdapter['deleteVariant']>[2]
    ) => adapter.deleteVariant(table, recordId, variant),
  };

  return tableClient as unknown as TableClient<DatabaseTableName>;
};

/**
 * Builds the server {@link DBClient} on top of an adapter. The browser uses
 * `createBrowserDatabaseClient`, which carries the reads only.
 *
 * @param context - Adapter, default variant and validation.
 */
export const createDatabaseClient = (
  context: DatabaseClientContext
): DBClient => {
  const batch = async (
    operations: readonly DatabaseOperation[]
  ): Promise<DatabaseOperationResult[]> => {
    const payloads = await Promise.all(
      operations.map(async (operation) => {
        const payload = getOperationPayload(operation);

        if (!payload) {
          throw new DatabaseError(
            'INVALID_ARGUMENTS',
            { operation: operation.type },
            'db.batch() accepts operations built by insertOperation, updateOperation or deleteOperation only.'
          );
        }

        if (payload.type === 'insert' && context.validateWrite) {
          return {
            ...payload,
            data: await context.validateWrite(
              payload.table,
              payload.data,
              'insert'
            ),
          };
        }

        if (payload.type === 'update' && context.validateWrite) {
          return {
            ...payload,
            patch: await context.validateWrite(
              payload.table,
              payload.patch,
              'update'
            ),
          };
        }

        return payload;
      })
    );

    const { results } = await context.adapter.runBatch(payloads);

    return results.map((result): DatabaseOperationResult => {
      switch (result.type) {
        case 'insert':
          return result;
        case 'update':
          return { type: 'update', id: result.record._id };
        case 'delete':
          return { type: 'delete', deleted: result.deleted > 0 };
      }
    });
  };

  return createTablesProxy<DBClient>(
    (table) => createTableClient(table, context),
    { batch }
  );
};
