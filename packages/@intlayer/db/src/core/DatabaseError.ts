/**
 * Codes of {@link DatabaseError} (spec §9.4). `BACKEND_ERROR` covers a failure
 * the backend did not qualify (5xx).
 */
export type DatabaseErrorCode =
  | 'MISSING_BACKEND'
  | 'MISSING_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'PERMISSION_DENIED'
  | 'ENVIRONMENT_NOT_ALLOWED'
  | 'LOCALE_NOT_ALLOWED'
  | 'SERVER_ONLY'
  | 'TABLE_NOT_PUBLIC'
  | 'TABLE_NOT_FOUND'
  | 'FUNCTION_NOT_FOUND'
  | 'RECORD_NOT_FOUND'
  | 'RECORD_MODIFIED'
  | 'INVALID_ARGUMENTS'
  | 'VALIDATION_FAILED'
  | 'UNIQUE_CONSTRAINT_FAILED'
  | 'REFERENCE_NOT_FOUND'
  | 'REFERENCE_CONSTRAINT_FAILED'
  | 'SCHEMA_MISMATCH'
  | 'TABLE_MIGRATING'
  | 'QUOTA_EXCEEDED'
  | 'STORAGE_LIMIT_REACHED'
  | 'RATE_LIMITED'
  | 'TIMEOUT'
  | 'BACKEND_ERROR';

/** Structured details of a {@link DatabaseError}. */
export type DatabaseErrorDetails = {
  /** Table concerned. */
  table?: string;
  /** Record concerned. */
  id?: string;
  /** Field concerned (`UNIQUE_CONSTRAINT_FAILED`, `REFERENCE_NOT_FOUND`…). */
  field?: string;
  /** HTTP status returned by the backend. */
  status?: number;
  /** Any other detail sent by the backend (zod issues, ids in conflict…). */
  [key: string]: unknown;
};

/**
 * Error raised by every Intlayer Database operation, on the server and in the
 * browser. Branch on `code`, never on `message`.
 *
 * @example
 * ```ts
 * try {
 *   await db.author.delete(authorId);
 * } catch (error) {
 *   if (isDatabaseError(error, 'REFERENCE_CONSTRAINT_FAILED')) { … }
 * }
 * ```
 */
export class DatabaseError extends Error {
  /** Stable error code. */
  readonly code: DatabaseErrorCode;
  /** Structured details. */
  readonly details: DatabaseErrorDetails;

  constructor(
    code: DatabaseErrorCode,
    details: DatabaseErrorDetails = {},
    message: string = code
  ) {
    super(message);

    this.name = 'DatabaseError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Whether `error` is a {@link DatabaseError}, optionally of a given code.
 * Works across bundles, where `instanceof` may fail.
 *
 * @param error - Caught value.
 * @param code - Expected code.
 */
export const isDatabaseError = (
  error: unknown,
  code?: DatabaseErrorCode
): error is DatabaseError =>
  typeof error === 'object' &&
  error !== null &&
  (error as Error).name === 'DatabaseError' &&
  (code === undefined || (error as DatabaseError).code === code);
