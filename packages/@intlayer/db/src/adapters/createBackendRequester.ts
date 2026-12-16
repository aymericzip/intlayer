import { toDatabaseError } from './wire';

/** Headers authenticating a request. */
export type AuthorizationHeaders = Record<string, string>;

/** Options of the HTTP adapter of the Intlayer backend. */
export type IntlayerAdapterOptions = {
  /** Origin of the Intlayer backend (`editor.backendURL`). */
  backendURL: string;
  /**
   * - `server`: authenticated routes, every operation.
   * - `public`: read-only routes of the public token (browser).
   * - `endUser`: routes of the public token, plus the writes an `owner` rule
   *   allows to the end user whose token goes with it (spec §9.7).
   */
  access: 'server' | 'public' | 'endUser';
  /** Headers authenticating each request (Bearer token, public token). */
  getAuthorizationHeaders: () =>
    | AuthorizationHeaders
    | Promise<AuthorizationHeaders>;
  /** Called once on a 401 before retrying: refreshes the token. */
  onAuthenticationError?: () => Promise<void>;
  /** Local schema hash of a table, sent as `x-intlayer-schema-hash` (§5.5.2). */
  getSchemaHash?: (
    table: string
  ) => string | undefined | Promise<string | undefined>;
  /** `fetch` implementation. Default: the global one. */
  fetch?: typeof fetch;
};

/** Envelope of every backend response. */
type ResponseEnvelope<Data> = {
  success?: boolean;
  data?: Data | null;
  error?: Parameters<typeof toDatabaseError>[1];
};

/** Description of one HTTP request to the backend. */
export type BackendRequest = {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  /** Table concerned, to send its local schema hash. */
  table?: string;
  query?: Record<string, string | undefined>;
  body?: unknown;
};

/** Sends requests to the database routes of the backend. */
export type BackendRequester = {
  /** Access level of the requests. */
  access: IntlayerAdapterOptions['access'];
  /** `true` on the routes of the public token (`public` and `endUser`). */
  isPublic: boolean;
  /** Prefix of the routes of the access level, public or authenticated. */
  routesPrefix: string;
  /** Path of the records of a table, on the routes of the access level. */
  getRecordsPath: (table: string) => string;
  /**
   * Sends a request and returns the `data` of the envelope.
   *
   * @throws DatabaseError mapped from the error of the response.
   */
  send: <Data>(request: BackendRequest) => Promise<Data | null>;
};

/** Header carrying the end-user token, next to the public token (spec §10.2.8). */
export const END_USER_TOKEN_HEADER = 'X-Intlayer-User-Token';

/** Prefix of the database routes (spec §10.1). */
export const DATABASE_PREFIX = '/api/database';

/** Prefix of the database routes open to the public browser token. */
const PUBLIC_DATABASE_PREFIX = '/api/public/database';

/** Path segment of a table, record id or variant key. */
export const encodePathSegment = (value: string): string =>
  encodeURIComponent(value);

/**
 * Builds the HTTP layer shared by the adapters: URL, authentication, schema
 * hash, one retry after a 401, and error mapping. Uses `fetch` only, so it
 * runs on Node, edge runtimes and browsers.
 *
 * @param options - Backend URL, access level and authentication.
 */
export const createBackendRequester = (
  options: IntlayerAdapterOptions
): BackendRequester => {
  const backendURL = options.backendURL.replace(/\/+$/, '');
  const isPublic = options.access !== 'server';
  const routesPrefix = isPublic ? PUBLIC_DATABASE_PREFIX : DATABASE_PREFIX;

  const send = async <Data>(
    request: BackendRequest,
    isRetry = false
  ): Promise<Data | null> => {
    const fetchImplementation = options.fetch ?? globalThis.fetch;
    const queryEntries = Object.entries(request.query ?? {}).filter(
      (entry): entry is [string, string] => entry[1] !== undefined
    );
    const queryString = queryEntries.length
      ? `?${new URLSearchParams(queryEntries).toString()}`
      : '';
    const schemaHash = request.table
      ? await options.getSchemaHash?.(request.table)
      : undefined;
    const hasBody = request.body !== undefined;

    const response = await fetchImplementation(
      `${backendURL}${request.path}${queryString}`,
      {
        method: request.method,
        credentials: 'omit',
        headers: {
          ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
          ...(schemaHash ? { 'x-intlayer-schema-hash': schemaHash } : {}),
          ...(await options.getAuthorizationHeaders()),
        },
        ...(hasBody ? { body: JSON.stringify(request.body) } : {}),
      }
    );

    if (response.status === 401 && !isRetry && options.onAuthenticationError) {
      await options.onAuthenticationError();
      return send<Data>(request, true);
    }

    const envelope = (await response
      .json()
      .catch(() => ({}))) as ResponseEnvelope<Data>;

    if (!response.ok || envelope.success === false) {
      throw toDatabaseError(response.status, envelope.error);
    }

    return envelope.data ?? null;
  };

  return {
    access: options.access,
    isPublic,
    routesPrefix,
    getRecordsPath: (table) =>
      `${routesPrefix}/${encodePathSegment(table)}/records`,
    send: (request) => send(request),
  };
};
