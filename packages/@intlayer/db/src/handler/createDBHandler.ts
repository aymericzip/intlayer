import type { Locale } from '@intlayer/types/allLocales';
import { isDatabaseFunction } from '../client/functions';
import type { FunctionRequestBody } from '../client/functionsProxy';
import { loadFunctionsModule } from '../client/serverFunctions';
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

/** Options of {@link createDBHandler}. */
export type DBHandlerOptions = {
  /**
   * Functions the endpoint serves, by name. Default: the module of
   * `database.functions`. Exports that are not a `query` or a `mutation` are
   * ignored.
   */
  functions?: Record<string, unknown>;
  /** Client given to the handlers. Default: the `createDB()` of each function. */
  db?: DBClient;
};

/** JSON response in the envelope the SDK reads. */
const jsonResponse = (status: number, payload: unknown): Response =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/** Error response, in the envelope of the backend. */
const errorResponse = (
  status: number,
  code: string,
  message: string,
  details: object = {}
): Response =>
  jsonResponse(status, {
    success: false,
    error: { code, message, ...details },
  });

/**
 * Builds the endpoint of the functions (spec §9.2, §10.2.7): it reads
 * `{ name, arguments, locale }`, runs the function with the incoming request,
 * so the handler can check the application's own session, and answers its
 * result as JSON. A standard `Request` → `Response` handler: Next.js route
 * handlers, Hono, Remix, Bun and Deno use it as it is.
 *
 * - Only `POST` with `Content-Type: application/json` (405, 415): a form
 *   posted from another site cannot call a function with the visitor's
 *   cookies.
 * - Only the functions of `database.functions`, by export name (404
 *   otherwise).
 * - Intlayer does not know end users: each handler checks who calls it.
 *
 * `functions.<name>()` of `@intlayer/db` calls this endpoint from a browser or
 * a native app.
 *
 * @example
 * ```ts
 * // app/api/intlayer-db/route.ts
 * import { createDBHandler } from '@intlayer/db/handler';
 *
 * export const POST = createDBHandler();
 * ```
 *
 * @param options - Functions to serve and client to give them.
 * @returns The request handler.
 */
export const createDBHandler = (
  options: DBHandlerOptions = {}
): ((request: Request) => Promise<Response>) => {
  const getFunctions = async (): Promise<Record<string, unknown>> =>
    options.functions ?? (await loadFunctionsModule());

  return async (request) => {
    if (request.method !== 'POST') {
      return errorResponse(405, 'METHOD_NOT_ALLOWED', 'Use POST.');
    }

    const contentType = request.headers.get('content-type') ?? '';

    if (!contentType.toLowerCase().startsWith('application/json')) {
      return errorResponse(
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'The body must be JSON (Content-Type: application/json).'
      );
    }

    let body: Partial<FunctionRequestBody>;

    try {
      body = (await request.json()) as Partial<FunctionRequestBody>;
    } catch {
      return errorResponse(400, 'INVALID_ARGUMENTS', 'The body is not JSON.');
    }

    const servedFunctions = await getFunctions();
    const databaseFunction =
      typeof body.name === 'string' && Object.hasOwn(servedFunctions, body.name)
        ? servedFunctions[body.name]
        : undefined;

    if (!isDatabaseFunction(databaseFunction)) {
      return errorResponse(
        404,
        'FUNCTION_NOT_FOUND',
        `No function is named "${String(body.name)}".`
      );
    }

    try {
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

      return jsonResponse(200, { success: true, data: result ?? null });
    } catch (error) {
      if (isDatabaseError(error)) {
        const { status: _status, ...details } = error.details;

        return errorResponse(
          STATUS_BY_CODE[error.code] ?? 500,
          error.code,
          error.message,
          details
        );
      }

      // Never leak the message of an unexpected error to the caller
      console.error('[intlayer-db] Function failed', body.name, error);

      return errorResponse(500, 'BACKEND_ERROR', 'The function failed.');
    }
  };
};
