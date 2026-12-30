import { createHash } from 'node:crypto';
import { getIntlayerAPI } from '@intlayer/api';
import {
  ENVIRONMENT_ID_HEADER,
  PROJECT_ID_HEADER,
} from '@intlayer/backend-contract/cliSessionToken';
import { auth } from '@intlayer/config/built';
import { getClientSecret } from '@intlayer/config/secrets';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  type McpClientCredentials,
  mcpRequestContext,
  parseAccessKeys,
  type StudioTarget,
} from '../server/requestContext';

/** Session of the user signed in on this machine (`intlayer login`). */
export type LocalSession = {
  sessionToken: string;
  /** Backend that issued the token, which may not be the default one. */
  backendURL: IntlayerConfig['auth']['backendURL'];
};

/** Options shared by the API-backed tool loaders. */
export type APIToolsOptions = {
  /**
   * Fall back to `auth.clientId` and `INTLAYER_CLIENT_SECRET` when
   * a call carries no credentials. Only for a local (stdio) server: on a hosted
   * server it would let any caller act as the server's own access key.
   */
  allowEnvironmentCredentials?: boolean;
  /**
   * Reads the session stored by `intlayer login`. Only for a local (stdio)
   * server, for the same reason. It comes before the environment credentials,
   * as in the CLI.
   */
  getLocalSession?: () => Promise<LocalSession | undefined>;
};

type CachedAccessToken = {
  accessToken: string;
  /** Epoch ms after which the token is refreshed. */
  refreshAt: number;
};

/** Tokens without expiry are still re-issued after this delay. */
const DEFAULT_TOKEN_LIFETIME_MS = 30 * 60 * 1000;
/** Refresh margin before the announced expiry. */
const TOKEN_REFRESH_MARGIN_MS = 60 * 1000;
/** Bounds memory on a long-running hosted server. */
const MAX_CACHED_TOKENS = 500;

/** Environment variable of a local server holding several access keys. */
const ACCESS_KEYS_VARIABLE = 'INTLAYER_ACCESS_KEYS';

const accessTokenCache = new Map<string, CachedAccessToken>();

/** Cache key bound to both id and secret, so a wrong secret never hits. */
const getCredentialsCacheKey = ({
  clientId,
  clientSecret,
}: McpClientCredentials): string =>
  createHash('sha256').update(`${clientId}:${clientSecret}`).digest('hex');

type AccessKeyProject = { clientId: string; id: string; name: string };

/** Project of each access key, which never changes. */
const accessKeyProjects = new Map<string, AccessKeyProject>();
/** Tokens the backend confirmed to open a target with. */
const verifiedTargets = new Set<string>();

/** Makes room for an entry by removing the oldest one. */
const evictOldest = (
  cache: Pick<Map<string, unknown>, 'size' | 'delete'> & {
    keys: () => Iterator<string>;
  }
): void => {
  if (cache.size < MAX_CACHED_TOKENS) return;

  const oldestKey = cache.keys().next().value;
  if (oldestKey) cache.delete(oldestKey);
};

/**
 * Clears cached access tokens (tests, or after a credential rotation).
 */
export const clearAccessTokenCache = (): void => {
  accessTokenCache.clear();
  accessKeyProjects.clear();
  verifiedTargets.clear();
};

/** Access keys configured for several projects, by the caller or locally. */
const getAccessKeyList = (options: APIToolsOptions): McpClientCredentials[] =>
  mcpRequestContext.getStore()?.accessKeys ??
  (options.allowEnvironmentCredentials
    ? parseAccessKeys(process.env[ACCESS_KEYS_VARIABLE])
    : []);

/**
 * Resolves the credentials of the current call: explicit tool arguments, then
 * the transport request context, then (local server only) the environment. A
 * `clientId` alone picks one of the configured access keys.
 *
 * @param explicitCredentials - Credentials passed as tool arguments.
 * @param options - Tool loader options.
 * @returns The credentials, or `undefined` when none are available.
 */
export const resolveCredentials = (
  explicitCredentials: Partial<McpClientCredentials>,
  options: APIToolsOptions
): McpClientCredentials | undefined => {
  if (explicitCredentials.clientId && explicitCredentials.clientSecret) {
    return {
      clientId: explicitCredentials.clientId,
      clientSecret: explicitCredentials.clientSecret,
    };
  }

  const accessKeys = getAccessKeyList(options);
  const pickedAccessKey = accessKeys.find(
    ({ clientId }) => clientId === explicitCredentials.clientId
  );

  if (pickedAccessKey) return pickedAccessKey;

  const requestContext = mcpRequestContext.getStore();

  if (requestContext?.credentials) return requestContext.credentials;

  // A token sent by the caller comes before their list of keys
  if (!options.allowEnvironmentCredentials) {
    return requestContext?.accessToken ? undefined : accessKeys[0];
  }

  const clientId = explicitCredentials.clientId ?? auth.clientId;
  const clientSecret = explicitCredentials.clientSecret ?? getClientSecret();

  return clientId && clientSecret ? { clientId, clientSecret } : accessKeys[0];
};

/**
 * Exchanges access key credentials for an OAuth2 access token, reusing a
 * cached token until shortly before it expires.
 *
 * @param credentials - Access key credentials.
 * @returns The access token.
 */
export const getAccessToken = async (
  credentials: McpClientCredentials
): Promise<string> => {
  const cacheKey = getCredentialsCacheKey(credentials);
  const cachedToken = accessTokenCache.get(cacheKey);

  if (cachedToken && cachedToken.refreshAt > Date.now()) {
    return cachedToken.accessToken;
  }

  const tokenResult = await getIntlayerAPI(
    {},
    { auth: { ...credentials, backendURL: auth.backendURL } }
  ).oAuth.getOAuth2AccessToken();

  const accessToken = tokenResult?.data?.accessToken;

  if (!accessToken) {
    throw new Error(
      'Failed to obtain OAuth2 access token. Check your credentials.'
    );
  }

  const expiresAt = tokenResult.data?.accessTokenExpiresAt
    ? new Date(tokenResult.data.accessTokenExpiresAt).getTime()
    : Date.now() + DEFAULT_TOKEN_LIFETIME_MS;

  evictOldest(accessTokenCache);

  accessTokenCache.set(cacheKey, {
    accessToken,
    refreshAt: expiresAt - TOKEN_REFRESH_MARGIN_MS,
  });

  return accessToken;
};

/** Reads the project of an access key. */
const getAccessKeyProject = async (
  credentials: McpClientCredentials
): Promise<AccessKeyProject> => {
  const cacheKey = getCredentialsCacheKey(credentials);
  const knownProject = accessKeyProjects.get(cacheKey);

  if (knownProject) return knownProject;

  const accessToken = await getAccessToken(credentials);
  const { data } = await getIntlayerAPI(
    { headers: { Authorization: `Bearer ${accessToken}` } },
    { auth: { backendURL: auth.backendURL } }
  ).oAuth.getCliSessionMe();

  if (!data) throw new Error('The access key is not valid anymore.');

  const project = {
    clientId: credentials.clientId,
    id: String(data.project.id),
    name: data.project.name,
  };

  evictOldest(accessKeyProjects);
  accessKeyProjects.set(cacheKey, project);

  return project;
};

/** Access keys a call can use: the main one, then those of the list. */
const getAvailableAccessKeys = (
  options: APIToolsOptions
): McpClientCredentials[] => {
  const mainAccessKey = resolveCredentials({}, options);
  const accessKeys = getAccessKeyList(options);

  return mainAccessKey
    ? [
        mainAccessKey,
        ...accessKeys.filter(
          ({ clientId }) => clientId !== mainAccessKey.clientId
        ),
      ]
    : accessKeys;
};

/**
 * Projects the configured access keys open. A key refused by the backend is
 * left out, so it does not hide the others.
 *
 * @param options - Tool loader options.
 */
export const getAccessKeyProjects = async (
  options: APIToolsOptions
): Promise<AccessKeyProject[]> => {
  if (getAccessKeyList(options).length === 0) return [];

  const results = await Promise.allSettled(
    getAvailableAccessKeys(options).map(getAccessKeyProject)
  );

  return results.flatMap((result) =>
    result.status === 'fulfilled' ? [result.value] : []
  );
};

/** Access key of the project a call aims at. */
const findProjectAccessKey = async (
  projectId: string,
  options: APIToolsOptions
): Promise<McpClientCredentials> => {
  const accessKeys = getAvailableAccessKeys(options);

  const projects = await Promise.allSettled(
    accessKeys.map(getAccessKeyProject)
  );
  const accessKey = accessKeys.find((_accessKey, index) => {
    const result = projects[index];

    return result?.status === 'fulfilled' && result.value.id === projectId;
  });

  if (!accessKey) {
    throw new Error(
      `No configured access key opens the project ${projectId}. Sign in with a session reaching it, or add its key to ${ACCESS_KEYS_VARIABLE}.`
    );
  }

  return accessKey;
};

/**
 * API client of a token, aimed at the project and environment of the call.
 *
 * The backend is asked once which ones it opened: one that ignores the headers
 * would write to the selected project instead.
 */
const createTargetedAPI = async (
  accessToken: string,
  backendURL: IntlayerConfig['auth']['backendURL']
): Promise<ReturnType<typeof getIntlayerAPI>> => {
  const { projectId, environmentId }: StudioTarget =
    mcpRequestContext.getStore()?.target ?? {};

  const api = getIntlayerAPI(
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(projectId && { [PROJECT_ID_HEADER]: projectId }),
        ...(environmentId && { [ENVIRONMENT_ID_HEADER]: environmentId }),
      },
    },
    { auth: { backendURL } }
  );

  if (!projectId && !environmentId) return api;

  const targetKey = createHash('sha256')
    .update([accessToken, projectId, environmentId].join(':'))
    .digest('hex');

  // Without a project, the environment depends on the selection
  if (projectId && verifiedTargets.has(targetKey)) return api;

  const { data } = await api.oAuth.getCliSessionMe();
  const openedEnvironment =
    data?.environment ??
    data?.project.environments?.find(({ isDefault }) => isDefault);

  if (projectId && String(data?.project.id) !== projectId) {
    throw new Error(
      `Intlayer Studio did not open the project ${projectId}. Select it with intlayer-cms-project-select, or update your self-hosted instance.`
    );
  }

  if (environmentId && String(openedEnvironment?.id) !== environmentId) {
    throw new Error(
      `The environment ${environmentId} cannot be opened with these credentials.`
    );
  }

  evictOldest(verifiedTargets);
  verifiedTargets.add(targetKey);

  return api;
};

/**
 * Authenticated Intlayer API client for the current tool call: tool
 * arguments, then the request headers, then the local session, then the
 * environment credentials. With several access keys, the project of the call
 * picks the key.
 *
 * @param explicitCredentials - Credentials passed as tool arguments, if any.
 * @param options - Tool loader options.
 * @returns The API client, authenticated with a bearer token.
 */
export const getAuthenticatedAPI = async (
  explicitCredentials: Partial<McpClientCredentials>,
  options: APIToolsOptions
): Promise<ReturnType<typeof getIntlayerAPI>> => {
  const requestContext = mcpRequestContext.getStore();
  const contextAccessToken = requestContext?.accessToken;
  const accessKeys = getAccessKeyList(options);
  const hasExplicitCredentials =
    Boolean(explicitCredentials.clientId && explicitCredentials.clientSecret) ||
    accessKeys.some(
      ({ clientId }) => clientId === explicitCredentials.clientId
    );
  const hasCallerCredentials =
    hasExplicitCredentials ||
    Boolean(
      requestContext?.credentials ??
      contextAccessToken ??
      requestContext?.accessKeys
    );

  if (!hasCallerCredentials) {
    const localSession = await options.getLocalSession?.();

    if (localSession) {
      return createTargetedAPI(
        localSession.sessionToken,
        localSession.backendURL
      );
    }
  }

  const targetProjectId = requestContext?.target?.projectId;
  const defaultCredentials = resolveCredentials(explicitCredentials, options);
  const credentials =
    targetProjectId &&
    defaultCredentials &&
    accessKeys.length > 0 &&
    !hasExplicitCredentials
      ? await findProjectAccessKey(targetProjectId, options)
      : defaultCredentials;

  const accessToken = credentials
    ? await getAccessToken(credentials)
    : contextAccessToken;

  if (!accessToken) {
    throw new Error(
      options.allowEnvironmentCredentials
        ? 'Not signed in to Intlayer Studio. Call intlayer-login to sign in with a session token, or set auth.clientId in intlayer.config.ts (e.g. process.env.INTLAYER_CLIENT_ID) and provide INTLAYER_CLIENT_SECRET in the MCP server environment.'
        : 'Intlayer credentials not found. Send an `Authorization: Bearer <access token or session token>` header, or the `x-intlayer-client-id` and `x-intlayer-client-secret` headers.'
    );
  }

  return createTargetedAPI(accessToken, auth.backendURL);
};
