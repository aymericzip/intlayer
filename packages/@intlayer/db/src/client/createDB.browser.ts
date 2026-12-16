import {
  createPublicClient,
  type PublicClientOptions,
} from '@intlayer/api/public';
import { editor } from '@intlayer/config/built';
import {
  type AuthorizationHeaders,
  createBackendRequester,
  END_USER_TOKEN_HEADER,
  type IntlayerAdapterOptions,
} from '../adapters/createBackendRequester';
import {
  createRecordReaders,
  type RecordReaders,
} from '../adapters/createRecordReaders';
import { createBrowserDatabaseClient } from './createBrowserDatabaseClient';
import type { CreateDBOptions } from './createDB';
import { createDefaultVariantResolver } from './resolveDefaultVariant';
import type { DBClient } from './types';

/**
 * Browser and native implementation of `createDB()`, selected by the
 * `browser` and `react-native` export conditions. Reads `publicRead` tables
 * with the public token, exchanged for the public `editor.clientId`: no secret
 * ever enters the bundle.
 *
 * - Without `auth`, writes raise `SERVER_ONLY` before any request.
 * - With `auth` (`createEndUserAuth()`), each request also carries the
 *   end-user token: the client reads the user's own records and writes them,
 *   within the `owner` rule of each table (spec §9.7).
 *
 * @param options - Adapter, default variant and end-user token. Credentials
 * are ignored.
 */
export const createDB = (options: CreateDBOptions = {}): DBClient => {
  const { auth } = options;
  const getDefaultVariant = createDefaultVariantResolver(options.variant);
  let requesterOptions: IntlayerAdapterOptions | undefined;
  let recordReaders: RecordReaders | undefined = options.adapter;

  // Built on first request: importing the module never touches the network.
  const getRequesterOptions = (): IntlayerAdapterOptions => {
    if (requesterOptions) return requesterOptions;

    const backendURL = options.backendURL ?? editor?.backendURL ?? '';
    const publicClient = createPublicClient({
      intlayerConfig: {
        editor: {
          ...editor,
          backendURL,
          clientId: options.clientId ?? editor?.clientId,
        },
      } as PublicClientOptions['intlayerConfig'],
    });

    requesterOptions = {
      backendURL,
      access: auth ? 'endUser' : 'public',
      getAuthorizationHeaders: async (): Promise<AuthorizationHeaders> => {
        const [publicToken, userToken] = await Promise.all([
          publicClient.getToken(),
          auth?.getToken(),
        ]);

        return {
          ...(publicToken ? { Authorization: `Bearer ${publicToken}` } : {}),
          ...(userToken ? { [END_USER_TOKEN_HEADER]: userToken } : {}),
        };
      },
      // A 401 asks the application for a new user token, then retries once
      ...(auth ? { onAuthenticationError: async () => auth.reset() } : {}),
      ...(options.fetch ? { fetch: options.fetch } : {}),
    };

    return requesterOptions;
  };

  const getRecordReaders = (): RecordReaders => {
    recordReaders ??= createRecordReaders(
      createBackendRequester(getRequesterOptions())
    );

    return recordReaders;
  };

  const client = createBrowserDatabaseClient({
    adapter: {
      getRecord: (...readArguments) =>
        getRecordReaders().getRecord(...readArguments),
      queryRecords: (...queryArguments) =>
        getRecordReaders().queryRecords(...queryArguments),
    },
    getDefaultVariant,
    ...(auth
      ? {
          writeMethods: auth.createWriteMethods(() =>
            options.adapter
              ? { adapter: options.adapter, getDefaultVariant }
              : { backend: getRequesterOptions(), getDefaultVariant }
          ),
        }
      : {}),
  });

  return client;
};
