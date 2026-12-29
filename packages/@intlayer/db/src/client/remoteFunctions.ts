import {
  getLiveSyncBaseURL,
  LIVE_DATABASE_FUNCTIONS_PATH,
} from '@intlayer/core/live';
import { toDatabaseError } from '../adapters/wire';
import { DatabaseError } from '../core/DatabaseError';
import type {
  DBFunctionsOptions,
  FunctionCaller,
  FunctionRequestBody,
} from './functionsProxy';

/** Transport set by {@link configureDBFunctions}. */
let transport: DBFunctionsOptions = {};

/**
 * Sets the transport of the functions of the `.db` files in a browser or a
 * native app. Only needed to add headers to each call, or to run the functions
 * on a server of yours (`createDBHandler`) instead of `intlayer live`. Has no
 * effect on the server, where the functions run in the process.
 *
 * @param options - Endpoint, headers and `fetch` of the calls.
 */
export const configureDBFunctions = (options: DBFunctionsOptions): void => {
  transport = options;
};

/** Envelope of an answer, as `createDBHandler` and the backend write it. */
type FunctionEnvelope = {
  success?: boolean;
  data?: unknown;
  error?: Parameters<typeof toDatabaseError>[1];
};

/**
 * Reads the answer of a call.
 *
 * @throws DatabaseError The error of the function, or `MISSING_BACKEND` when
 * something else answered: the page of a static host, the 404 of the framework.
 */
const readAnswer = (
  name: string,
  url: string,
  status: number,
  body: string
): unknown => {
  let envelope: FunctionEnvelope | null = null;

  try {
    envelope = JSON.parse(body) as FunctionEnvelope | null;
  } catch {
    // Not an answer of the functions, reported below
  }

  if (envelope?.success === true) return envelope.data;
  if (envelope?.error) throw toDatabaseError(status, envelope.error);

  throw new DatabaseError(
    'MISSING_BACKEND',
    { functionName: name, status },
    `${name}() runs on a server, and ${url} did not answer (HTTP ${status}). Start the application with intlayer live, or call ${name}() from a server function of your framework.`
  );
};

/** Endpoint of `intlayer live`, `undefined` when Live Content is off. */
const getLiveFunctionsURL = (): string | undefined => {
  const baseURL =
    process.env.INTLAYER_LIVE_SYNC === 'false'
      ? undefined
      : getLiveSyncBaseURL();

  return baseURL && `${baseURL}${LIVE_DATABASE_FUNCTIONS_PATH}`;
};

/**
 * Runs a function on the server, with a `POST` of
 * `{ name, arguments, locale }` as JSON to `intlayer live`, or to the endpoint
 * of `configureDBFunctions`.
 *
 * @throws DatabaseError `MISSING_BACKEND` when no server runs the functions, or
 * the error the function raised.
 */
export const callRemoteFunction: FunctionCaller = async (
  name,
  callArguments,
  { locale, signal }
) => {
  const url = transport.url ?? getLiveFunctionsURL();

  if (!url) {
    throw new DatabaseError(
      'MISSING_BACKEND',
      { functionName: name },
      `${name}() runs on a server. Call it from a server function of your framework, or turn on liveContent and database.exposeFunctions to call it from the browser.`
    );
  }

  const call: FunctionRequestBody = {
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
    body: JSON.stringify(call),
    ...(signal ? { signal } : {}),
  });

  return readAnswer(name, url, response.status, await response.text());
};
