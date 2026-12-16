import { toDatabaseError } from '../adapters/wire';
import { DatabaseError } from '../core/DatabaseError';
import type { FunctionCallOptions } from './functions';
import {
  createFunctionsProxy,
  type DBFunctionsOptions,
  DEFAULT_FUNCTIONS_URL,
  type DatabaseFunctions,
  type FunctionRequestBody,
} from './functionsProxy';

/** Transport set by {@link configureDBFunctions}. */
let transport: DBFunctionsOptions = {};

/**
 * Sets the transport of `functions` in a browser or a native app: endpoint of
 * `createDBHandler` and headers of each call. Optional on a web page served
 * with the endpoint (`/api/intlayer-db`). Has no effect on the server, where
 * the functions run in the process.
 *
 * @param options - Endpoint, headers and `fetch` of the calls.
 */
export const configureDBFunctions = (options: DBFunctionsOptions): void => {
  transport = options;
};

/**
 * Posts one call to the endpoint of `createDBHandler`: `POST` of
 * `{ name, arguments, locale }` as JSON, with the headers of the transport.
 *
 * @throws DatabaseError `MISSING_BACKEND` without endpoint outside a page,
 * or the error the handler answered.
 */
export const callRemoteFunction = async (
  name: string,
  callArguments: unknown,
  { locale, signal }: FunctionCallOptions
): Promise<unknown> => {
  const hasOrigin = Boolean(
    (globalThis as { location?: { origin?: string } }).location?.origin
  );
  const url = transport.url ?? (hasOrigin ? DEFAULT_FUNCTIONS_URL : undefined);

  if (!url) {
    throw new DatabaseError(
      'MISSING_BACKEND',
      { functionName: name },
      'Call configureDBFunctions({ url }): there is no page origin to call /api/intlayer-db on.'
    );
  }

  const body: FunctionRequestBody = {
    name,
    arguments: callArguments ?? {},
    ...(locale ? { locale } : {}),
  };
  const response = await (transport.fetch ?? globalThis.fetch)(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(await transport.headers?.()),
    },
    body: JSON.stringify(body),
    ...(signal ? { signal } : {}),
  });
  const envelope = (await response.json().catch(() => ({}))) as {
    success?: boolean;
    data?: unknown;
    error?: Parameters<typeof toDatabaseError>[1];
  };

  if (!response.ok || envelope.success === false) {
    throw toDatabaseError(response.status, envelope.error);
  }

  return envelope.data;
};

/**
 * Functions of `database.functions`, browser and native build: each call is
 * a request to `createDBHandler`. Their code never enters the bundle.
 */
export const functions: DatabaseFunctions =
  createFunctionsProxy(callRemoteFunction);
