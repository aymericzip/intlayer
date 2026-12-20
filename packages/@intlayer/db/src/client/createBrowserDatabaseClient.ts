import { DatabaseError } from '../core/DatabaseError';
import type { BrowserWriteMethods } from './createEndUserAuth';
import {
  createTableReader,
  createTablesProxy,
  type TableReaderContext,
} from './createTableReader';
import type { DBClient, ReadonlyTableClient } from './types';

/** Dependencies of {@link createBrowserDatabaseClient}. */
export type BrowserDatabaseClientContext = TableReaderContext & {
  /**
   * Writes of a signed-in end user, from `createEndUserAuth()` (spec §9.7).
   * Without them, every write raises `SERVER_ONLY`.
   */
  writeMethods?: BrowserWriteMethods;
};

/** Error of a write attempted in the browser. */
const createServerOnlyError = (
  operation: string,
  table?: string
): DatabaseError =>
  new DatabaseError(
    'SERVER_ONLY',
    { ...(table ? { table } : {}), operation },
    `db.${table ? `${table}.` : ''}${operation}() runs on the server only: call it from a loader, a server action or an API route.`
  );

/**
 * Stub of a write method: `*Operation` builders throw at once, the others
 * return a rejected promise, as their server counterparts would.
 */
const createServerOnlyMethod =
  (table: string, operation: string) => (): Promise<never> => {
    const error = createServerOnlyError(operation, table);

    if (operation.endsWith('Operation')) throw error;

    return Promise.reject(error);
  };

/**
 * Builds the browser {@link DBClient}: same type as on the server, but only
 * the reads carry code.
 *
 * - Without end user, every write raises `SERVER_ONLY` before any request, and
 *   no write path ends up in the client bundle.
 * - With one, the writes an `owner` rule can allow go through
 *   `context.writeMethods`; variants stay `SERVER_ONLY`.
 *
 * @param context - Adapter reads, default variant and end-user writes.
 */
export const createBrowserDatabaseClient = (
  context: BrowserDatabaseClientContext
): DBClient => {
  const { writeMethods } = context;

  return createTablesProxy<DBClient>(
    (table) =>
      new Proxy(createTableReader(table, context), {
        get: (tableReader, property) => {
          if (property in tableReader) {
            return tableReader[property as keyof ReadonlyTableClient<string>];
          }
          if (typeof property !== 'string' || property === 'then') {
            return undefined;
          }

          return (
            writeMethods?.getMethod(table, property) ??
            createServerOnlyMethod(table, property)
          );
        },
      }),
    {
      batch:
        writeMethods?.batch ??
        (() => Promise.reject(createServerOnlyError('batch'))),
    }
  );
};
