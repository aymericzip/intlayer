import type {
  IncludedRelation,
  StoredRecord,
  StoredVariant,
} from '../core/adapter';
import { DatabaseError, type DatabaseErrorCode } from '../core/DatabaseError';
import { getAtPath, type PlainObject, setAtPath } from '../core/paths';

/**
 * JSON form of a record in a backend response: dates are ISO strings. The
 * response lists the date fields of each table in `dateFields`, so the client
 * revives them without knowing the schema (no zod in the browser bundle).
 */
export type WireRecord = Omit<
  StoredRecord,
  'createdAt' | 'updatedAt' | 'included'
> & {
  createdAt: string;
  updatedAt: string;
  included?: Record<string, WireIncludedRelation>;
};

/** JSON form of an {@link IncludedRelation}. */
export type WireIncludedRelation =
  | { kind: 'one'; record: WireRecord | null }
  | { kind: 'many'; records: WireRecord[] }
  | { kind: 'page'; records: WireRecord[]; cursor: string | null }
  | { kind: 'count'; count: number };

/** JSON form of a {@link StoredVariant}. */
export type WireVariant = Omit<StoredVariant, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

/** Date fields (dotted paths) of each table present in a response. */
export type WireDateFields = Record<string, string[]>;

/** Revives the date fields of a record content. */
const reviveDates = (
  data: PlainObject,
  dateFields: string[] = []
): PlainObject =>
  dateFields.reduce((revivedData, path) => {
    const value = getAtPath(revivedData, path);

    return typeof value === 'string'
      ? setAtPath(revivedData, path, new Date(value))
      : revivedData;
  }, data);

/** Revives the records of an included relation. */
const decodeIncludedRelation = (
  relation: WireIncludedRelation,
  dateFields: WireDateFields
): IncludedRelation => {
  switch (relation.kind) {
    case 'one':
      return {
        kind: 'one',
        record: relation.record
          ? decodeRecord(relation.record, dateFields)
          : null,
      };
    case 'many':
      return {
        kind: 'many',
        records: relation.records.map((record) =>
          decodeRecord(record, dateFields)
        ),
      };
    case 'page':
      return {
        kind: 'page',
        records: relation.records.map((record) =>
          decodeRecord(record, dateFields)
        ),
        cursor: relation.cursor,
      };
    case 'count':
      return relation;
  }
};

/**
 * Turns a record of a backend response into a {@link StoredRecord}: dates of
 * the content and of the metadata become `Date` instances, recursively for
 * included relations.
 *
 * @param record - Record as received.
 * @param dateFields - Date fields of each table of the response.
 */
export const decodeRecord = (
  record: WireRecord,
  dateFields: WireDateFields = {}
): StoredRecord => {
  const { included, createdAt, updatedAt, ...rest } = record;

  return {
    ...rest,
    data: reviveDates(record.data, dateFields[record.table]),
    createdAt: new Date(createdAt),
    updatedAt: new Date(updatedAt),
    ...(included
      ? {
          included: Object.fromEntries(
            Object.entries(included).map(([relationName, relation]) => [
              relationName,
              decodeIncludedRelation(relation, dateFields),
            ])
          ),
        }
      : {}),
  };
};

/**
 * Turns a variant of a backend response into a {@link StoredVariant}.
 *
 * @param variant - Variant as received.
 * @param table - Table of the record.
 * @param dateFields - Date fields of each table of the response.
 */
export const decodeVariant = (
  variant: WireVariant,
  table: string,
  dateFields: WireDateFields = {}
): StoredVariant => ({
  ...variant,
  data: reviveDates(variant.data, dateFields[table]),
  createdAt: new Date(variant.createdAt),
  updatedAt: new Date(variant.updatedAt),
});

/** Every {@link DatabaseErrorCode}, to recognize the codes the backend sends. */
const DATABASE_ERROR_CODES = new Set<string>([
  'MISSING_BACKEND',
  'MISSING_CREDENTIALS',
  'UNAUTHORIZED',
  'PERMISSION_DENIED',
  'ENVIRONMENT_NOT_ALLOWED',
  'LOCALE_NOT_ALLOWED',
  'SERVER_ONLY',
  'TABLE_NOT_PUBLIC',
  'TABLE_NOT_FOUND',
  'FUNCTION_NOT_FOUND',
  'RECORD_NOT_FOUND',
  'RECORD_MODIFIED',
  'INVALID_ARGUMENTS',
  'VALIDATION_FAILED',
  'UNIQUE_CONSTRAINT_FAILED',
  'REFERENCE_NOT_FOUND',
  'REFERENCE_CONSTRAINT_FAILED',
  'SCHEMA_MISMATCH',
  'TABLE_MIGRATING',
  'QUOTA_EXCEEDED',
  'STORAGE_LIMIT_REACHED',
  'RATE_LIMITED',
  'TIMEOUT',
  'BACKEND_ERROR',
] satisfies DatabaseErrorCode[]);

/** Backend codes that have another name in the SDK. */
const BACKEND_CODE_ALIASES: Record<string, DatabaseErrorCode> = {
  PLAN_STORAGE_LIMIT_REACHED: 'STORAGE_LIMIT_REACHED',
};

/** Code of an error without a recognized backend code, from its HTTP status. */
const STATUS_CODES: Record<number, DatabaseErrorCode> = {
  400: 'INVALID_ARGUMENTS',
  401: 'UNAUTHORIZED',
  403: 'PERMISSION_DENIED',
  404: 'RECORD_NOT_FOUND',
  409: 'SCHEMA_MISMATCH',
  412: 'RECORD_MODIFIED',
  413: 'QUOTA_EXCEEDED',
  429: 'RATE_LIMITED',
  503: 'TABLE_MIGRATING',
  504: 'TIMEOUT',
};

/** Error payload of the backend envelope. */
type WireError = {
  code?: string;
  title?: string;
  message?: string;
  [key: string]: unknown;
};

/**
 * Builds the {@link DatabaseError} of a failed backend response.
 *
 * @param status - HTTP status.
 * @param error - `error` of the response envelope.
 */
export const toDatabaseError = (
  status: number,
  error: WireError | WireError[] | undefined
): DatabaseError => {
  const firstError = Array.isArray(error) ? error[0] : error;
  const backendCode = firstError?.code ?? '';
  const code: DatabaseErrorCode = DATABASE_ERROR_CODES.has(backendCode)
    ? (backendCode as DatabaseErrorCode)
    : (BACKEND_CODE_ALIASES[backendCode] ??
      STATUS_CODES[status] ??
      'BACKEND_ERROR');
  const { code: _code, title: _title, message, ...details } = firstError ?? {};

  return new DatabaseError(code, { ...details, status }, message ?? code);
};
