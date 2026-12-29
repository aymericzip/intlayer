import { stat } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { pathToFileURL } from 'node:url';
import { loadEnvFile } from '@intlayer/config/env';
import { getAppLogger } from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import { LIVE_DATABASE_FUNCTIONS_PATH } from '@intlayer/core/live';
import {
  ensureDatabaseHandler,
  isDatabaseServedByLive,
} from '@intlayer/engine/build';
import type { IntlayerConfig } from '@intlayer/types/config';
import { LIVE_CORS_HEADERS } from './liveDictionaries';
import { getForwardedHeaders } from './liveProxy';

/** Largest body of a call: arguments, never a file. */
const MAX_BODY_BYTES = 1024 * 1024;

type DatabaseRequestHandler = (request: Request) => Promise<Response>;

type DatabaseHandlerModule = { handleDatabaseRequest: DatabaseRequestHandler };

export type LiveDatabaseFunctions = {
  /**
   * Runs the function a `POST /db` names.
   *
   * @returns Whether the request was answered.
   */
  handleRequest: (
    request: IncomingMessage,
    response: ServerResponse
  ) => boolean;
};

/** Reads a body, `undefined` when it is too large. */
const readBody = async (
  request: IncomingMessage
): Promise<Buffer | undefined> => {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) return undefined;
    chunks.push(chunk as Buffer);
  }

  return Buffer.concat(chunks);
};

/** Request given to the handlers, with the cookies and the public address. */
const toWebRequest = (request: IncomingMessage, body: Buffer): Request => {
  const headers = new Headers();

  for (const [name, value] of Object.entries(getForwardedHeaders(request))) {
    if (value === undefined || name.startsWith(':')) continue;
    for (const item of [value].flat()) headers.append(name, item);
  }

  const host = headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const protocol = headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const origin = `${protocol === 'https' ? 'https' : 'http'}://${host}`;

  return new Request(
    URL.canParse(origin)
      ? new URL(LIVE_DATABASE_FUNCTIONS_PATH, origin)
      : `http://localhost${LIVE_DATABASE_FUNCTIONS_PATH}`,
    {
      method: request.method,
      headers,
      ...(request.method === 'POST' ? { body: new Uint8Array(body) } : {}),
    }
  );
};

/**
 * Runs the functions of the `.db` files for the browser, when
 * `database.exposeFunctions` is on. They run in this process, with the access
 * key, from the bundle `intlayer build` writes. An edited file applies at the
 * next call.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param loadHandlerPath - Path of the bundle. For tests.
 */
export const createLiveDatabaseFunctions = (
  configuration: IntlayerConfig,
  loadHandlerPath: () => Promise<string> = () =>
    ensureDatabaseHandler(configuration)
): LiveDatabaseFunctions => {
  const appLogger = getAppLogger(configuration);
  const isServed = isDatabaseServedByLive(configuration);
  let hasEnvironment = false;

  /** The handlers read the `.env` files, as they do in the application. */
  const loadEnvironment = (): void => {
    if (hasEnvironment) return;

    hasEnvironment = true;
    const { clientSecret } = configuration.auth;
    const variables = {
      ...loadEnvFile(),
      ...(clientSecret ? { INTLAYER_CLIENT_SECRET: clientSecret } : {}),
    };

    for (const [name, value] of Object.entries(variables)) {
      process.env[name] ??= value;
    }
  };

  const loadHandler = async (): Promise<DatabaseRequestHandler> => {
    loadEnvironment();

    const handlerPath = await loadHandlerPath();
    const { mtimeMs } = await stat(handlerPath);
    // Another URL per version: modules are cached for good
    const { handleDatabaseRequest } = (await import(
      `${pathToFileURL(handlerPath).href}?version=${mtimeMs}`
    )) as DatabaseHandlerModule;

    return handleDatabaseRequest;
  };

  const sendError = (
    response: ServerResponse,
    status: number,
    code: string,
    message: string
  ): void => {
    response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...LIVE_CORS_HEADERS,
    });
    response.end(JSON.stringify({ success: false, error: { code, message } }));
  };

  const answer = async (
    request: IncomingMessage,
    response: ServerResponse
  ): Promise<void> => {
    const body = await readBody(request);

    if (!body) {
      sendError(response, 413, 'INVALID_ARGUMENTS', 'The body is too large.');
      return;
    }

    const handleDatabaseRequest = await loadHandler();
    const webResponse = await handleDatabaseRequest(
      toWebRequest(request, body)
    );

    response.writeHead(webResponse.status, {
      ...Object.fromEntries(webResponse.headers),
      'Cache-Control': 'no-store',
      ...LIVE_CORS_HEADERS,
    });
    response.end(await webResponse.text());
  };

  return {
    handleRequest: (request, response) => {
      if (request.url?.split('?')[0] !== LIVE_DATABASE_FUNCTIONS_PATH) {
        return false;
      }

      if (!isServed) {
        sendError(
          response,
          404,
          'FUNCTION_NOT_FOUND',
          'The functions of the .db files run on the server only: set database.exposeFunctions to true to call them from the browser.'
        );
        return true;
      }

      answer(request, response).catch((error) => {
        appLogger(
          `Failed to run a database function: ${extractErrorMessage(error)}`,
          { level: 'error' }
        );

        // The cause stays in the logs: it may name files of the server
        if (response.headersSent) response.end();
        else {
          sendError(response, 500, 'BACKEND_ERROR', 'The function failed.');
        }
      });

      return true;
    },
  };
};
