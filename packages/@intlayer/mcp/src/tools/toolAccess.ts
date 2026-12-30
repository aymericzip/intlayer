import { setTimeout } from 'node:timers/promises';
import { mcpRequestContext } from '../server/requestContext';
import {
  type APIToolsOptions,
  getAuthenticatedAPI,
  type LocalSession,
  resolveCredentials,
} from './apiAuth';
import type { McpServer } from './docs';
import { getLocalConfiguration } from './localSession';

/**
 * What a tool needs to be listed: `studio`, a session or an access key of
 * Intlayer Studio; `admin`, those of an admin of the platform, on this machine.
 */
export type ToolAccess = 'studio' | 'admin';

/** The assistant waits for the tool list: an unreachable Studio must not block it. */
const ROLE_CHECK_TIMEOUT_MS = 3000;

/** Whether credentials open the admin tools, by session token or client id. */
const adminCredentials = new Map<string, boolean>();

/**
 * Server registering its tools with a required access, for a tool loader.
 *
 * @param server - MCP server.
 * @param access - Access the tools need to be listed.
 */
export const requireToolAccess = (
  server: McpServer,
  access: ToolAccess
): McpServer => ({
  registerTool: (name, config, handler) =>
    server.registerTool(name, { ...config, access }, handler),
});

const readLocalSession = async ({
  getLocalSession,
}: APIToolsOptions): Promise<LocalSession | undefined> => {
  try {
    return await getLocalSession?.();
  } catch {
    // Unreadable configuration: the tools still have to be listed
    return undefined;
  }
};

/** Access key of the local project, which the CLI commands use. */
const hasProjectCredentials = (): boolean => {
  try {
    const { clientId, clientSecret } = getLocalConfiguration().auth;

    return Boolean(clientId && clientSecret);
  } catch {
    return false;
  }
};

/**
 * Whether the current credentials are those of an admin. An access key also
 * needs the `user:admin` grant.
 *
 * @param credentialsId - Session token, or client id of the access key.
 * @param isAccessKey - Whether the credentials are an access key.
 * @param options - Tool loader options.
 */
const hasAdminAccess = async (
  credentialsId: string,
  isAccessKey: boolean,
  options: APIToolsOptions
): Promise<boolean> => {
  const knownResult = adminCredentials.get(credentialsId);

  if (knownResult !== undefined) return knownResult;

  try {
    const result = await Promise.race([
      getAuthenticatedAPI({}, options).then((api) =>
        api.oAuth.getCliSessionMe()
      ),
      setTimeout(ROLE_CHECK_TIMEOUT_MS, undefined, { ref: false }),
    ]);

    if (!result?.data) return false;

    const { user, permissions } = result.data;
    const isAdmin =
      user?.role === 'admin' &&
      (!isAccessKey || Boolean(permissions?.includes('user:admin')));
    adminCredentials.set(credentialsId, isAdmin);

    return isAdmin;
  } catch {
    // Signed out or offline: checked again with the next list
    return false;
  }
};

/**
 * Access the caller has, which decides the tools worth listing. It is not a
 * security check: the backend authorizes every call.
 *
 * @param options - Tool loader options.
 */
export const getToolAccess = async (
  options: APIToolsOptions
): Promise<ToolAccess[]> => {
  const { accessToken, credentials } = mcpRequestContext.getStore() ?? {};

  if (accessToken || credentials) return ['studio'];

  const localSession = await readLocalSession(options);

  if (localSession) {
    return (await hasAdminAccess(localSession.sessionToken, false, options))
      ? ['studio', 'admin']
      : ['studio'];
  }

  const accessKey = resolveCredentials({}, options);

  if (accessKey) {
    return (await hasAdminAccess(accessKey.clientId, true, options))
      ? ['studio', 'admin']
      : ['studio'];
  }

  return options.allowEnvironmentCredentials && hasProjectCredentials()
    ? ['studio']
    : [];
};
