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
 * Intlayer Studio; `admin`, the local session of an admin of the platform.
 */
export type ToolAccess = 'studio' | 'admin';

/** The assistant waits for the tool list: an unreachable Studio must not block it. */
const ROLE_CHECK_TIMEOUT_MS = 3000;

/** Whether the user of a session token is an admin, by token. */
const adminSessions = new Map<string, boolean>();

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

const isAdminSession = async (
  { sessionToken }: LocalSession,
  options: APIToolsOptions
): Promise<boolean> => {
  const knownResult = adminSessions.get(sessionToken);

  if (knownResult !== undefined) return knownResult;

  try {
    const api = await getAuthenticatedAPI({}, options);
    const result = await Promise.race([
      api.oAuth.getCliSessionMe(),
      setTimeout(ROLE_CHECK_TIMEOUT_MS, undefined, { ref: false }),
    ]);

    if (!result?.data) return false;

    const isAdmin = result.data.user?.role === 'admin';
    adminSessions.set(sessionToken, isAdmin);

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
    return (await isAdminSession(localSession, options))
      ? ['studio', 'admin']
      : ['studio'];
  }

  const hasAccessKey =
    Boolean(resolveCredentials({}, options)) ||
    (Boolean(options.allowEnvironmentCredentials) && hasProjectCredentials());

  return hasAccessKey ? ['studio'] : [];
};
