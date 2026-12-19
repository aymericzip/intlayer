import { createAuthManager } from '@intlayer/api/cms';
import { auth, cms } from '@intlayer/config/built';
import { getClientSecret } from '@intlayer/config/secrets';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  AuthorizationHeaders,
  IntlayerAdapterOptions,
} from '../adapters/createBackendRequester';
import { createIntlayerAdapter } from '../adapters/createIntlayerAdapter';
import type { DataAdapter } from '../core/adapter';
import { DatabaseError } from '../core/DatabaseError';
import { createDatabaseClient } from './createDatabaseClient';
import type { EndUserAuth } from './createEndUserAuth';
import { createWriteValidator } from './createWriteValidator';
import {
  createDefaultVariantResolver,
  type DefaultVariantOption,
} from './resolveDefaultVariant';
import type { DBClient } from './types';

/** Options of `createDB()`, the same on the server and in the browser. */
export type CreateDBOptions = {
  /**
   * Adapter to use instead of the Intlayer backend (bridge mode, tests).
   */
  adapter?: DataAdapter;
  /**
   * Default variant of every read: one value or chain for every table, or a
   * map keyed by table name (`{ item: 'school1', default: 'base' }`).
   */
  variant?: DefaultVariantOption;
  /** Backend URL. Default: `cms.backendURL`. */
  backendURL?: string;
  /** Access key id. Default: `auth.clientId`. */
  clientId?: string;
  /** Access key secret, server only. Default: `INTLAYER_CLIENT_SECRET`. */
  clientSecret?: string;
  /** Pre-issued session token, used instead of the access key. */
  sessionToken?: string;
  /**
   * End user signed in, from `createEndUserAuth()`: browser and native apps
   * only (spec §9.7). The client then writes the records an `owner` rule gives
   * to that user, and reads them with every field. Ignored on the server,
   * whose access key already has every right.
   */
  auth?: EndUserAuth;
  /**
   * Zod schemas of the tables (the `schemas` of the configuration). When
   * given, writes are validated locally first, `refine` and `transform`
   * included, and each request carries the schema hash (spec §5.5.2).
   */
  schemas?: Record<string, unknown>;
  /** `fetch` implementation. Default: the global one. */
  fetch?: typeof fetch;
};

/** Schema hashes computed once per table. */
const createSchemaHashResolver = (schemas: Record<string, unknown>) => {
  const schemaHashes = new Map<string, Promise<string | undefined>>();

  return (table: string): Promise<string | undefined> => {
    let schemaHash = schemaHashes.get(table);

    if (!schemaHash) {
      const schema = schemas[table];

      schemaHash = schema
        ? import('../schema/serializeTableSchema').then(
            async ({ serializeTableSchema }) =>
              (await serializeTableSchema(table, schema as never)).schemaHash
          )
        : Promise.resolve(undefined);
      schemaHashes.set(table, schemaHash);
    }

    return schemaHash;
  };
};

/** Options naming the backend and the credentials of the server. */
export type ServerConnectionOptions = Pick<
  CreateDBOptions,
  'backendURL' | 'clientId' | 'clientSecret' | 'sessionToken' | 'fetch'
>;

/** Backend URL and authentication of the server, shared by its requests. */
export type ServerConnection = Pick<
  IntlayerAdapterOptions,
  'backendURL' | 'getAuthorizationHeaders' | 'onAuthenticationError' | 'fetch'
>;

/**
 * Resolves the backend and the project access key of the server: the options
 * first, then `cms.backendURL`, `auth.clientId` and
 * `INTLAYER_CLIENT_SECRET`.
 *
 * @param options - Backend URL and credentials.
 * @throws DatabaseError `MISSING_BACKEND` without backend URL.
 */
export const createServerConnection = (
  options: ServerConnectionOptions = {}
): ServerConnection => {
  const backendURL = options.backendURL ?? cms?.backendURL;
  const clientId = options.clientId ?? auth?.clientId;
  const clientSecret =
    options.clientSecret ?? (clientId ? getClientSecret() : undefined);

  if (!backendURL) {
    throw new DatabaseError(
      'MISSING_BACKEND',
      {},
      'Set cms.backendURL in intlayer.config.ts to use Intlayer Database.'
    );
  }

  const authManager = createAuthManager(
    {
      auth: { clientId, clientSecret },
      cms: { backendURL },
    } as Pick<IntlayerConfig, 'auth' | 'cms'>,
    options.sessionToken ? { sessionToken: options.sessionToken } : {}
  );

  return {
    backendURL,
    getAuthorizationHeaders: async (): Promise<AuthorizationHeaders> => {
      if (!authManager.hasCredentials) {
        throw new DatabaseError(
          'MISSING_CREDENTIALS',
          {},
          'Set auth.clientId and INTLAYER_CLIENT_SECRET (or pass a sessionToken) to use Intlayer Database.'
        );
      }

      await authManager.ensureAuth();

      const headers = new Headers(authManager.fetcherOptions.headers);
      const authorization = headers.get('Authorization');

      return authorization ? { Authorization: authorization } : {};
    },
    onAuthenticationError: async () => authManager.reset(),
    ...(options.fetch ? { fetch: options.fetch } : {}),
  };
};

/** Default adapter of the server: the backend, with the project access key. */
const createServerAdapter = (options: CreateDBOptions): DataAdapter =>
  createIntlayerAdapter({
    ...createServerConnection(options),
    access: 'server',
    ...(options.schemas
      ? { getSchemaHash: createSchemaHashResolver(options.schemas) }
      : {}),
  });

/**
 * Creates the Intlayer Database client. Server implementation: every
 * operation, authenticated with the project access key.
 *
 * The same import resolves to the browser implementation in client bundles
 * (`browser` export condition): reads of `publicRead` tables only.
 *
 * @example
 * ```ts
 * // src/db.ts
 * import { createDB } from '@intlayer/db';
 *
 * export const db = createDB();
 *
 * const post = await db.blogPost.get(postId, { locale: 'fr' });
 * ```
 *
 * @param options - Adapter, default variant, credentials.
 */
export const createDB = (options: CreateDBOptions = {}): DBClient => {
  let adapter = options.adapter;

  // Resolved on first use: importing `src/db.ts` must never throw.
  const getAdapter = (): DataAdapter => {
    adapter ??= createServerAdapter(options);

    return adapter;
  };

  const lazyAdapter = new Proxy({} as DataAdapter, {
    get: (_target, property) => getAdapter()[property as keyof DataAdapter],
  });

  return createDatabaseClient({
    adapter: lazyAdapter,
    getDefaultVariant: createDefaultVariantResolver(options.variant),
    ...(options.schemas
      ? { validateWrite: createWriteValidator(options.schemas) }
      : {}),
  });
};
