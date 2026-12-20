import type { RecordReaders } from '../adapters/createRecordReaders';
import type {
  IncludedRelation,
  ReadOptions,
  RecordQuery,
  StoredRecord,
} from '../core/adapter';
import { normalizeId } from '../core/ids';
import type { PlainObject } from '../core/paths';
import type { RecordVariantChain } from '../core/variants';
import type { DatabaseTableName, ReadonlyTableClient } from './types';

/** Dependencies of the reads of a table. */
export type TableReaderContext = {
  adapter: RecordReaders;
  /** Default variant of a table, from `createDB({ variant })`. */
  getDefaultVariant: (table: string) => RecordVariantChain | undefined;
};

/** Converts an included relation to its shape in a result record. */
const toIncludedResult = (relation: IncludedRelation): unknown => {
  switch (relation.kind) {
    case 'one':
      return relation.record ? toResultRecord(relation.record) : null;
    case 'many':
      return relation.records.map(toResultRecord);
    case 'page':
      return {
        items: relation.records.map(toResultRecord),
        cursor: relation.cursor,
      };
    case 'count':
      return { count: relation.count };
  }
};

/**
 * Flattens a {@link StoredRecord} into the record the application reads:
 * `_id` and system fields, the content, `_translation`, and the relations.
 *
 * @param record - Record returned by the adapter.
 */
export const toResultRecord = (record: StoredRecord): PlainObject => ({
  _id: record._id,
  _createdAt: record.createdAt,
  _updatedAt: record.updatedAt,
  ...(record.createdBy ? { _createdBy: record.createdBy } : {}),
  ...(record.updatedBy ? { _updatedBy: record.updatedBy } : {}),
  ...(record.variant !== undefined ? { _variant: record.variant } : {}),
  ...record.data,
  ...(record.translationStatuses
    ? { _translation: record.translationStatuses }
    : {}),
  ...Object.fromEntries(
    Object.entries(record.included ?? {}).map(([relationName, relation]) => [
      relationName,
      toIncludedResult(relation),
    ])
  ),
});

/**
 * Variant the flag driving the table (`experiments.<key>.database`) serves to
 * the visitor. The flag runtime loads only when an experiment drives content.
 *
 * @param table - Table name.
 */
const getFlagVariant = async (table: string): Promise<string | undefined> => {
  if (process.env.INTLAYER_FLAG_CONTENT === 'false') return undefined;

  const { getVisitorTableFlagVariant } = await import('@intlayer/core/flags');

  return getVisitorTableFlagVariant(table);
};

/**
 * Read options with the variant of the table applied: the one of the call,
 * else the one of the flag driving the table, falling back to the default
 * variant of `createDB`.
 */
const toReadOptions = async (
  table: string,
  options: PlainObject | undefined,
  context: TableReaderContext
): Promise<ReadOptions> => {
  const callVariant = options?.variant as RecordVariantChain | undefined;
  let variant = callVariant;

  if (variant === undefined) {
    const defaultVariant = context.getDefaultVariant(table);
    const flagVariant = await getFlagVariant(table);

    variant =
      flagVariant === undefined
        ? defaultVariant
        : defaultVariant === undefined
          ? flagVariant
          : [
              flagVariant,
              ...(Array.isArray(defaultVariant)
                ? defaultVariant
                : [defaultVariant]),
            ];
  }

  return {
    ...(options as ReadOptions | undefined),
    ...(variant !== undefined ? { variant } : {}),
  };
};

/**
 * Builds `get`, `list` and `normalizeId` of a table: the part of the client
 * shared by the server and the browser.
 *
 * @param table - Table name.
 * @param context - Adapter reads and default variant.
 */
export const createTableReader = (
  table: string,
  context: TableReaderContext
): ReadonlyTableClient<DatabaseTableName> => {
  const tableReader = {
    get: async (recordId: string, options?: PlainObject) => {
      const record = await context.adapter.getRecord(
        table,
        recordId,
        await toReadOptions(table, options, context)
      );

      return record ? toResultRecord(record) : null;
    },

    list: async (options?: PlainObject) => {
      const { cursor, ...queryOptions } = (options ?? {}) as Omit<
        RecordQuery,
        'cursor'
      > & { cursor?: string | null };
      const page = await context.adapter.queryRecords(table, {
        ...(await toReadOptions(table, queryOptions, context)),
        ...(cursor ? { cursor } : {}),
      });

      return {
        items: page.records.map(toResultRecord),
        cursor: page.cursor,
      };
    },

    normalizeId: (value: unknown) => normalizeId(table, value),
  };

  return tableReader as unknown as ReadonlyTableClient<DatabaseTableName>;
};

/**
 * Resolves `db.<table>` through a `Proxy`: no code is generated per table and
 * the client stays small whatever the number of tables. Table clients are
 * built once, on first access.
 *
 * @param createTableClient - Builds the client of a table.
 * @param properties - Properties of the client itself, such as `batch`.
 */
export const createTablesProxy = <Client extends object>(
  createTableClient: (table: string) => unknown,
  properties: PlainObject = {}
): Client => {
  const tableClients = new Map<string, unknown>();

  return new Proxy({} as Client, {
    get: (_target, property) => {
      // Not a thenable: `await db` must not call `db.then`.
      if (typeof property !== 'string' || property === 'then') {
        return undefined;
      }
      if (Object.hasOwn(properties, property)) return properties[property];

      if (!tableClients.has(property)) {
        tableClients.set(property, createTableClient(property));
      }

      return tableClients.get(property);
    },
  });
};
