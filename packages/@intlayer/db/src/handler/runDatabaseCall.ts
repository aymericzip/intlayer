import type { Locale } from '@intlayer/types/allLocales';
import { isDatabaseFunction } from '../client/functions';
import type { FunctionRequestBody } from '../client/functionsProxy';
import {
  getOwnFunction,
  loadDatabaseFunction,
} from '../client/serverFunctions';
import type { DBClient } from '../client/types';
import { isDatabaseError } from '../core/DatabaseError';
import { isPlainObject } from '../core/paths';

/** HTTP status of the error codes a function may raise. */
const STATUS_BY_CODE: Partial<Record<string, number>> = {
  INVALID_ARGUMENTS: 400,
  VALIDATION_FAILED: 400,
  UNAUTHORIZED: 401,
  PERMISSION_DENIED: 403,
  RECORD_NOT_FOUND: 404,
  TABLE_NOT_FOUND: 404,
  FUNCTION_NOT_FOUND: 404,
  RECORD_MODIFIED: 409,
  UNIQUE_CONSTRAINT_FAILED: 409,
  REFERENCE_CONSTRAINT_FAILED: 409,
  UNSUPPORTED_MEDIA_TYPE: 415,
};

/** Options of `createDBHandler`. */
export type DBHandlerOptions = {
  /**
   * Functions the endpoint serves, by key then name:
   * `{ comment: { addComment } }`. Default: the exports of the `.db` files
   * (`database.functions`). Exports that are not a `query` or a `mutation` are
   * ignored.
   */
  functions?: Record<string, Record<string, unknown>>;
  /** Client given to the handlers. Default: the `createDB()` of each function. */
  db?: DBClient;
};

/** Status and envelope the SDK reads. */
export type CallOutcome = { status: number; payload: object };

/** Error outcome, in the envelope of the backend. */
export const getErrorOutcome = (
  status: number,
  code: string,
  message: string,
  details: object = {}
): CallOutcome => ({
  status,
  payload: { success: false, error: { code, message, ...details } },
});

/**
 * Loads the function a visitor names, `undefined` when none is served under
 * this name.
 *
 * @param name - Name sent by the visitor.
 * @param options - Functions to serve.
 */
export const loadServedFunction = async (
  name: unknown,
  { functions }: DBHandlerOptions
) => {
  if (typeof name !== 'string') return undefined;

  const databaseFunction = functions
    ? getOwnFunction(functions, name)
    : await loadDatabaseFunction(name);

  return isDatabaseFunction(databaseFunction) ? databaseFunction : undefined;
};

/**
 * Runs the function a visitor calls. Never throws: an error becomes an outcome.
 *
 * @param body - Call sent by the visitor, unchecked.
 * @param request - Incoming request, given to the handler.
 * @param options - Functions to serve and client to give them.
 */
export const runDatabaseCall = async (
  body: Partial<FunctionRequestBody>,
  request: Request,
  options: DBHandlerOptions
): Promise<CallOutcome> => {
  try {
    const databaseFunction = await loadServedFunction(body.name, options);

    if (!databaseFunction) {
      return getErrorOutcome(
        404,
        'FUNCTION_NOT_FOUND',
        `No function is named "${String(body.name)}".`
      );
    }

    const result = await databaseFunction(
      isPlainObject(body.arguments) ? body.arguments : {},
      {
        request,
        ...(typeof body.locale === 'string'
          ? { locale: body.locale as Locale }
          : {}),
        ...(options.db ? { db: options.db } : {}),
      }
    );

    return { status: 200, payload: { success: true, data: result ?? null } };
  } catch (error) {
    if (isDatabaseError(error)) {
      const { status: _status, ...details } = error.details;

      return getErrorOutcome(
        STATUS_BY_CODE[error.code] ?? 500,
        error.code,
        error.message,
        details
      );
    }

    // Never leak the message of an unexpected error to the caller
    console.error('[intlayer-db] Function failed', body.name, error);

    return getErrorOutcome(500, 'BACKEND_ERROR', 'The function failed.');
  }
};
