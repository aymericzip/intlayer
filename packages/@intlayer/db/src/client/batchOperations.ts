import type { BatchOperation, WriteOptions } from '../core/adapter';
import { BATCH_INSERT_REFERENCE_PREFIX } from '../core/adapter';
import type { PlainObject } from '../core/paths';
import type { DatabaseOperation } from './types';

/** Batch payload of each operation object, kept out of its public shape. */
const operationPayloads = new WeakMap<DatabaseOperation, BatchOperation>();

/** Counter making operation ids unique within the process. */
let operationCounter = 0;

/** New id of a batch insertion. */
const createOperationId = (): string => {
  operationCounter += 1;

  return `${Date.now().toString(36)}_${operationCounter.toString(36)}`;
};

/**
 * Write options sent to the adapter: the locale only.
 *
 * @param options - Options given to the write method.
 */
export const toWriteOptions = (options: WriteOptions = {}): WriteOptions =>
  options.locale ? { locale: options.locale } : {};

/**
 * Batch payload of an operation built by `insertOperation`, `updateOperation`
 * or `deleteOperation`; `undefined` for any other object.
 *
 * @param operation - Operation passed to `db.batch()`.
 */
export const getOperationPayload = (
  operation: DatabaseOperation
): BatchOperation | undefined => operationPayloads.get(operation);

/**
 * Builds the `*Operation` methods of a table. They only describe a write, so
 * they stay synchronous and light: the browser client exposes them without
 * loading the write path.
 *
 * @param table - Table name.
 */
export const createOperationBuilders = (table: string) => ({
  insertOperation: (data: PlainObject, options?: WriteOptions) => {
    const operationId = createOperationId();
    const operation = {
      type: 'insert',
      table,
      id: `${BATCH_INSERT_REFERENCE_PREFIX}${operationId}`,
    } as DatabaseOperation;

    operationPayloads.set(operation, {
      type: 'insert',
      table,
      operationId,
      data,
      ...(options?.locale ? { options: toWriteOptions(options) } : {}),
    });

    return operation;
  },

  updateOperation: (
    recordId: string,
    patch: PlainObject,
    options?: Record<string, unknown>
  ) => {
    const operation = { type: 'update', table } as DatabaseOperation;

    operationPayloads.set(operation, {
      type: 'update',
      table,
      recordId,
      patch,
      ...(options ? { options } : {}),
    });

    return operation;
  },

  deleteOperation: (recordId: string) => {
    const operation = { type: 'delete', table } as DatabaseOperation;

    operationPayloads.set(operation, { type: 'delete', table, recordId });

    return operation;
  },
});
