import type { DataAdapter, ReadOptions, RecordPage } from '../core/adapter';
import { isDatabaseError } from '../core/DatabaseError';
import {
  type BackendRequester,
  encodePathSegment,
} from './createBackendRequester';
import { decodeRecord, type WireDateFields, type WireRecord } from './wire';

/** The read methods of a {@link DataAdapter}: all the browser needs. */
export type RecordReaders = Pick<DataAdapter, 'getRecord' | 'queryRecords'>;

/** Response of a list. */
type WirePage = {
  records: WireRecord[];
  cursor: string | null;
  dateFields?: WireDateFields;
};

/** Encodes the read options as query parameters. */
const toReadQuery = (
  options: ReadOptions
): Record<string, string | undefined> => ({
  locale: options.locale,
  fallbackLocale: options.fallbackLocale,
  select: options.select?.join(','),
  withTranslationStatus: options.withTranslationStatus ? 'true' : undefined,
  variant:
    options.variant === undefined ? undefined : JSON.stringify(options.variant),
  include:
    options.include === undefined ? undefined : JSON.stringify(options.include),
});

/**
 * Builds `getRecord` and `queryRecords` over HTTP. With the public token, a
 * list is a cacheable `GET` with the query in the URL.
 *
 * @param requester - HTTP layer of the backend.
 */
export const createRecordReaders = (
  requester: BackendRequester
): RecordReaders => ({
  getRecord: async (table, recordId, readOptions) => {
    try {
      const data = await requester.send<{
        record: WireRecord;
        dateFields?: WireDateFields;
      }>({
        method: 'GET',
        path: `${requester.getRecordsPath(table)}/${encodePathSegment(recordId)}`,
        table,
        query: toReadQuery(readOptions),
      });

      return data ? decodeRecord(data.record, data.dateFields) : null;
    } catch (error) {
      if (isDatabaseError(error, 'RECORD_NOT_FOUND')) return null;
      throw error;
    }
  },

  queryRecords: async (table, query): Promise<RecordPage> => {
    const data = await requester.send<WirePage>(
      requester.isPublic
        ? {
            method: 'GET',
            path: requester.getRecordsPath(table),
            table,
            query: { query: JSON.stringify(query) },
          }
        : {
            method: 'POST',
            path: `${requester.getRecordsPath(table)}/query`,
            table,
            body: query,
          }
    );

    return {
      records: (data?.records ?? []).map((record) =>
        decodeRecord(record, data?.dateFields)
      ),
      cursor: data?.cursor ?? null,
    };
  },
});
