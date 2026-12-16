import type {
  AdapterCapabilities,
  BatchOperationResult,
  DataAdapter,
  StoredRecord,
  StoredVariant,
} from '../core/adapter';
import { DatabaseError } from '../core/DatabaseError';
import { DATABASE_LIMITS } from '../core/limits';
import type { PlainObject } from '../core/paths';
import { getVariantKey, type RecordVariantValue } from '../core/variants';
import {
  createBackendRequester,
  encodePathSegment,
  type IntlayerAdapterOptions,
} from './createBackendRequester';
import { createRecordReaders } from './createRecordReaders';
import {
  decodeRecord,
  decodeVariant,
  type WireDateFields,
  type WireRecord,
  type WireVariant,
} from './wire';

export type {
  AuthorizationHeaders,
  IntlayerAdapterOptions,
} from './createBackendRequester';

/** Capabilities of the hosted backend (MongoDB adapter behind it). */
const INTLAYER_CAPABILITIES: AdapterCapabilities = {
  transactions: true,
  uniqueConstraints: true,
  localeCollation: true,
  maxRecordBytes: DATABASE_LIMITS.maxRecordBytesShared,
  foreignKeys: 'emulated',
  schemaMigrations: 'automatic',
};

/**
 * {@link DataAdapter} talking to the Intlayer backend over HTTP: the default
 * adapter of `createDB()`, on the server and in the browser. It only uses
 * `fetch`, so it runs on Node, edge runtimes and browsers.
 *
 * @param options - Backend URL, access level and authentication.
 */
export const createIntlayerAdapter = (
  options: IntlayerAdapterOptions
): DataAdapter => {
  const requester = createBackendRequester(options);
  const { send, access } = requester;
  const recordsPath = requester.getRecordsPath;

  const refuse = (operation: string, table?: string): never => {
    throw new DatabaseError(
      'SERVER_ONLY',
      { ...(table ? { table } : {}), operation },
      `${operation} runs on the server only.`
    );
  };

  /** Variants, listings of variants: the access key only. */
  const assertServerAccess = (operation: string, table?: string): void => {
    if (access !== 'server') refuse(operation, table);
  };

  /** Record writes: the access key, or an end user under an `owner` rule. */
  const assertWriteAccess = (operation: string, table?: string): void => {
    if (access === 'public') refuse(operation, table);
  };

  const variantPath = async (
    table: string,
    recordId: string,
    variant: RecordVariantValue
  ): Promise<string> =>
    `${recordsPath(table)}/${encodePathSegment(recordId)}/variants/${encodePathSegment(
      await getVariantKey(variant)
    )}`;

  return {
    name: 'intlayer',
    capabilities: INTLAYER_CAPABILITIES,

    ...createRecordReaders(requester),

    insertRecords: async (table, records, writeOptions) => {
      assertWriteAccess('insert', table);

      const data = await send<{ ids: string[] }>({
        method: 'POST',
        path: recordsPath(table),
        table,
        body: { records, options: writeOptions },
      });

      return data?.ids ?? [];
    },

    updateRecord: async (table, recordId, patch, updateOptions) => {
      assertWriteAccess('update', table);

      const data = await send<{
        record: WireRecord;
        dateFields?: WireDateFields;
      }>({
        method: 'PATCH',
        path: `${recordsPath(table)}/${encodePathSegment(recordId)}`,
        table,
        body: { patch, options: updateOptions },
      });

      if (!data) {
        throw new DatabaseError('RECORD_NOT_FOUND', { table, id: recordId });
      }

      return decodeRecord(data.record, data.dateFields);
    },

    deleteRecords: async (table, recordIds) => {
      assertWriteAccess('delete', table);

      if (recordIds.length === 0) return 0;
      // Grouped deletion is an admin route (spec §10.1)
      if (recordIds.length > 1) assertServerAccess('delete', table);

      const [firstRecordId] = recordIds;
      const data =
        recordIds.length === 1 && firstRecordId !== undefined
          ? await send<{ deleted: number }>({
              method: 'DELETE',
              path: `${recordsPath(table)}/${encodePathSegment(firstRecordId)}`,
              table,
            })
          : await send<{ deleted: number }>({
              method: 'POST',
              path: `${recordsPath(table)}/delete`,
              table,
              body: { ids: recordIds },
            });

      return data?.deleted ?? 0;
    },

    runBatch: async (operations) => {
      assertWriteAccess('batch');

      const data = await send<{
        results: (
          | Exclude<BatchOperationResult, { type: 'update' }>
          | { type: 'update'; record: WireRecord }
        )[];
        dateFields?: WireDateFields;
      }>({
        method: 'POST',
        path: `${requester.routesPrefix}/batch`,
        body: { operations },
      });

      return {
        results: (data?.results ?? []).map((result) =>
          result.type === 'update'
            ? {
                type: 'update',
                record: decodeRecord(result.record, data?.dateFields),
              }
            : result
        ),
      };
    },

    listVariants: async (table, recordId): Promise<StoredVariant[]> => {
      assertServerAccess('listVariants', table);

      const data = await send<{
        variants: WireVariant[];
        dateFields?: WireDateFields;
      }>({
        method: 'GET',
        path: `${recordsPath(table)}/${encodePathSegment(recordId)}/variants`,
        table,
      });

      return (data?.variants ?? []).map((variant) =>
        decodeVariant(variant, table, data?.dateFields)
      );
    },

    upsertVariant: async (
      table,
      recordId,
      variant,
      variantData,
      writeOptions
    ) => {
      assertServerAccess('upsertVariant', table);

      const data = await send<{
        variant: WireVariant;
        dateFields?: WireDateFields;
      }>({
        method: 'PUT',
        path: await variantPath(table, recordId, variant),
        table,
        body: {
          variant,
          data: variantData satisfies PlainObject,
          options: writeOptions,
        },
      });

      if (!data) {
        throw new DatabaseError('RECORD_NOT_FOUND', { table, id: recordId });
      }

      return decodeVariant(data.variant, table, data.dateFields);
    },

    deleteVariant: async (table, recordId, variant) => {
      assertServerAccess('deleteVariant', table);

      const data = await send<{ deleted: boolean }>({
        method: 'DELETE',
        path: await variantPath(table, recordId, variant),
        table,
      });

      return data?.deleted ?? false;
    },

    promoteVariant: async (table, recordId, variant): Promise<StoredRecord> => {
      assertServerAccess('promoteVariant', table);

      const data = await send<{
        record: WireRecord;
        dateFields?: WireDateFields;
      }>({
        method: 'POST',
        path: `${await variantPath(table, recordId, variant)}/promote`,
        table,
      });

      if (!data) {
        throw new DatabaseError('RECORD_NOT_FOUND', { table, id: recordId });
      }

      return decodeRecord(data.record, data.dateFields);
    },
  };
};
