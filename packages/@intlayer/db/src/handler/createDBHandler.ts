import type { FunctionRequestBody } from '../client/functionsProxy';
import { isPlainObject } from '../core/paths';
import {
  type CallOutcome,
  type DBHandlerOptions,
  getErrorOutcome,
  runDatabaseCall,
} from './runDatabaseCall';

export type { DBHandlerOptions } from './runDatabaseCall';

const toResponse = ({ status, payload }: CallOutcome): Response =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/**
 * Builds the endpoint of the functions (spec §9.2, §10.2.7): it reads
 * `{ name, arguments, locale }`, runs the function with the incoming request,
 * so the handler can check the application's own session, and answers its
 * result as JSON. A standard `Request` → `Response` handler: Hono, Remix, Bun
 * and Deno use it as it is.
 *
 * `intlayer live` serves it when `database.exposeFunctions` is `true`. Mount it
 * yourself only to run the functions on another server, whose URL is given to
 * `configureDBFunctions({ url })`.
 *
 * - Only `POST` with `Content-Type: application/json` (405, 415): a form
 *   posted from another site cannot call a function with the visitor's
 *   cookies.
 * - Only the functions of the `.db` files (`database.functions`), by
 *   qualified name, `comment.addComment` (404 otherwise).
 * - Intlayer does not know end users: each handler checks who calls it.
 *
 * @example
 * ```ts
 * // server.ts
 * import { createDBHandler } from '@intlayer/db/handler';
 *
 * const databaseHandler = createDBHandler();
 *
 * app.post('/api/intlayer-db', ({ req }) => databaseHandler(req.raw));
 * ```
 *
 * @param options - Functions to serve and client to give them.
 * @returns The request handler.
 */
export const createDBHandler =
  (options: DBHandlerOptions = {}): ((request: Request) => Promise<Response>) =>
  async (request) => {
    if (request.method !== 'POST') {
      return toResponse(
        getErrorOutcome(405, 'METHOD_NOT_ALLOWED', 'Use POST.')
      );
    }

    const contentType = request.headers.get('content-type') ?? '';

    if (!contentType.toLowerCase().startsWith('application/json')) {
      return toResponse(
        getErrorOutcome(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'The body must be JSON (Content-Type: application/json).'
        )
      );
    }

    const body: unknown = await request.json().catch(() => undefined);

    if (!isPlainObject(body)) {
      return toResponse(
        getErrorOutcome(
          400,
          'INVALID_ARGUMENTS',
          'The body is not a JSON object.'
        )
      );
    }

    return toResponse(
      await runDatabaseCall(
        body as Partial<FunctionRequestBody>,
        request,
        options
      )
    );
  };
