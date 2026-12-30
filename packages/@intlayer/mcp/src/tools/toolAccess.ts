import { setTimeout } from 'node:timers/promises';
import { z } from 'zod/mini';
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

/** Tools about the account, or changing what the session selects. */
const UNTARGETED_TOOLS = new Set([
  'intlayer-session-get',
  'intlayer-organizations-list',
  'intlayer-organization-select',
  'intlayer-organization-update',
  'intlayer-cms-projects-list',
  'intlayer-cms-project-select',
  'intlayer-cms-project-create',
  'intlayer-cms-environment-select',
  'intlayer-cms-environment-reset',
]);

const targetFields = {
  projectId: z.optional(z.string()).register(z.globalRegistry, {
    description: 'Project to work on. Default: the selected one.',
  }),
  environmentId: z.optional(z.string()).register(z.globalRegistry, {
    description: 'Environment to work on. Default: the selected one.',
  }),
};

type RegisterTool = McpServer['registerTool'];

/**
 * Lets each call of a Studio tool pick its project and environment, so an
 * assistant works on several projects without moving the shared selection.
 */
const registerTargetedTool =
  (server: McpServer): RegisterTool =>
  (name, config, handler) => {
    if (UNTARGETED_TOOLS.has(name)) {
      return server.registerTool(name, config, handler);
    }

    const inputSchema = config.inputSchema ?? {};

    server.registerTool(
      name,
      { ...config, inputSchema: { ...targetFields, ...inputSchema } },
      ({ projectId, environmentId, ...input }) =>
        mcpRequestContext.run(
          {
            ...mcpRequestContext.getStore(),
            target: { projectId, environmentId },
          },
          () =>
            handler({
              ...input,
              // A tool declaring the field reads it as well
              ...('projectId' in inputSchema && { projectId }),
            })
        )
    );
  };

/**
 * Server registering its tools with a required access, for a tool loader.
 *
 * @param server - MCP server.
 * @param access - Access the tools need to be listed.
 */
export const requireToolAccess = (
  server: McpServer,
  access: ToolAccess
): McpServer => {
  const registerTool: RegisterTool = (name, config, handler) =>
    server.registerTool(name, { ...config, access }, handler);

  return {
    registerTool:
      access === 'studio'
        ? registerTargetedTool({ registerTool })
        : registerTool,
  };
};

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
  const { accessToken, credentials, accessKeys } =
    mcpRequestContext.getStore() ?? {};

  if (accessToken || credentials || accessKeys) return ['studio'];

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
