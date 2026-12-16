/**
 * Limits of Intlayer Database V1 (spec §6.5). Shared by the push checks, the
 * SDK and the backend, so both sides refuse the same requests.
 */
export const DATABASE_LIMITS = {
  /** Allowed table names. */
  tableNamePattern: /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/,
  /** Allowed variant names. */
  variantNamePattern: /^[A-Za-z0-9_-]{1,64}$/,
  /** Nesting levels of a table schema. */
  maxSchemaDepth: 10,
  /** Size of a record, every locale included, in shared storage. */
  maxRecordBytesShared: 1_000_000,
  /** Size of a record, every locale included, in dedicated storage. */
  maxRecordBytesDedicated: 8_000_000,
  /** Translation metadata stored per field and per locale, in bytes. */
  translationMetadataBytes: 60,
  /** Default page size of `list`. */
  defaultPageSize: 20,
  /** Largest page of `list`. */
  maxPageSize: 100,
  /** Operations in one `batch` (one transaction). */
  maxBatchOperations: 500,
  /** Values in an `in` / `nin` filter. */
  maxInValues: 100,
  /** Conditions in one filter. */
  maxFilterConditions: 20,
  /** Nesting of `and` / `or` in one filter. */
  maxFilterDepth: 4,
  /** Ids in a reference array (`z.array(id('tag')).max(n)`). */
  maxReferenceArrayLength: 100,
  /** Fields in a compound index. */
  maxIndexFields: 32,
  /** Relations loaded by one `include`. */
  maxIncludeRelations: 5,
  /** Nesting of `include`. */
  maxIncludeDepth: 2,
  /** Default page of an inverse relation in `include`. */
  defaultInverseIncludeLimit: 20,
  /** Largest page of an inverse relation in `include`. */
  maxInverseIncludeLimit: 100,
  /** Records touched by a delete (cascade included) before it must go to a background job. */
  maxDeleteCascade: 500,
} as const;
