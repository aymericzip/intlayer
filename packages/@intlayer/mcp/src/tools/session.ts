import { getIntlayerAPI } from '@intlayer/api';
import {
  login,
  logoutCliSession,
  resolveProjectRoot,
  writeCliSessionToken,
} from '@intlayer/cli';
import { setupStudioCredentials } from '@intlayer/engine/cli';
import { z } from 'zod/mini';
import { fail, ok } from './api';
import { type APIToolsOptions, getAccessKeyProjects } from './apiAuth';
import type { McpServer } from './docs';
import { getLocalConfiguration, setActiveProjectRoot } from './localSession';
import { additive, createAPIToolRegistrar, readOnly } from './registerAPITool';

/** Time after which an unanswered browser login is given up. */
const LOGIN_TIMEOUT_MS = 5 * 60 * 1000;
/** Lifetime of the tokens of backends which do not return their expiry. */
const SESSION_LIFETIME_MS = 2 * 60 * 60 * 1000;
const SESSION_TOKEN_PREFIX = 'clisession_';

const projectRootSchema = z.optional(z.string()).register(z.globalRegistry, {
  description:
    'Absolute path of the project root. Defaults to the working directory of the server.',
});

/** Aborts the login waiting for the browser, if any. */
let pendingLoginController: AbortController | undefined;

/**
 * Starts the browser login. The session is stored in the background once the
 * user has confirmed: MCP clients time out long before that.
 *
 * @param projectRoot - Root directory of the project.
 * @param onSignedIn - Called once the session is stored.
 * @returns The URL to confirm the login at.
 */
const startBrowserLogin = (
  projectRoot: string,
  onSignedIn?: () => void
): Promise<string> => {
  pendingLoginController?.abort();

  const loginController = new AbortController();
  const timeout = setTimeout(() => loginController.abort(), LOGIN_TIMEOUT_MS);

  pendingLoginController = loginController;

  return new Promise<string>((resolve, reject) => {
    login({
      exitAfter: false,
      configOptions: { baseDir: projectRoot },
      signal: loginController.signal,
      onLoginUrl: resolve,
      // The user picked an access key instead of a session
      onCredentials: (credentials) =>
        setupStudioCredentials(projectRoot, credentials),
    })
      .then(onSignedIn)
      .catch(reject)
      .finally(() => {
        clearTimeout(timeout);

        if (pendingLoginController === loginController) {
          pendingLoginController = undefined;
        }
      });
  });
};

/**
 * Stores a session token the user already has, once the backend accepts it.
 *
 * @param projectRoot - Root directory of the project.
 * @param sessionToken - Token issued by `intlayer login`.
 */
const storeSessionToken = async (
  projectRoot: string,
  sessionToken: string
): Promise<void> => {
  if (!sessionToken.startsWith(SESSION_TOKEN_PREFIX)) {
    throw new Error(
      `A session token starts with \`${SESSION_TOKEN_PREFIX}\`. Omit it to sign in through the browser.`
    );
  }

  const configuration = getLocalConfiguration(projectRoot);

  const { data } = await getIntlayerAPI(
    { headers: { Authorization: `Bearer ${sessionToken}` } },
    { auth: { backendURL: configuration.auth.backendURL } }
  ).oAuth.getCliSessionMe();

  pendingLoginController?.abort();

  await writeCliSessionToken(
    configuration,
    sessionToken,
    data?.expiresAt
      ? new Date(data.expiresAt)
      : new Date(Date.now() + SESSION_LIFETIME_MS)
  );
};

/**
 * Registers the tools signing the user in and out on this machine. Local
 * server only: a hosted one gets the token from the request headers.
 *
 * @param server - MCP server.
 * @param onSignedIn - Called once the user has confirmed in the browser, long
 *   after the tool answered.
 */
export const loadLoginTools = (
  server: McpServer,
  onSignedIn?: () => void
): void => {
  server.registerTool(
    'intlayer-login',
    {
      title: 'Sign in to Intlayer Studio',
      description:
        'Sign in to Intlayer Studio with a two-week session token. The user picks in the browser what it reaches: their whole account, one organization or one project. Opens the browser and returns immediately with the login URL: show it to the user, wait for them to confirm, then check with intlayer-session-get. The other Studio tools are listed once signed in: if they are missing, the user has to reconnect the MCP server. The session is shared with the CLI. Next steps to set up an application: select or create the project (intlayer-cms-project-*), create an access key (intlayer-access-key-create), then publish with intlayer-config-push and intlayer-push. To work on several projects, sign in once and pass `projectId` to each Studio tool.',
      inputSchema: {
        projectRoot: projectRootSchema,
        sessionToken: z.optional(z.string()).register(z.globalRegistry, {
          description:
            'Session token the user already has (`clisession_…`), when no browser is available. Never ask for it: prefer the browser login, which keeps it out of the conversation.',
        }),
      },
      annotations: { ...additive, openWorldHint: true },
    },
    async ({ projectRoot, sessionToken }) => {
      try {
        const root = resolveProjectRoot(projectRoot);

        if (sessionToken) {
          await storeSessionToken(root, sessionToken);
          setActiveProjectRoot(root);

          return ok({ status: 'signed-in', projectRoot: root });
        }

        const loginUrl = await startBrowserLogin(root, onSignedIn);
        setActiveProjectRoot(root);

        return ok({
          status: 'waiting-for-browser',
          loginUrl,
          projectRoot: root,
          expiresInMinutes: LOGIN_TIMEOUT_MS / 60_000,
        });
      } catch (error) {
        return fail('Sign in', error);
      }
    }
  );

  server.registerTool(
    'intlayer-logout',
    {
      access: 'studio',
      title: 'Sign out of Intlayer Studio',
      description:
        'Revoke the session token stored on this machine, for the CLI too. Access keys in the environment file stay in use.',
      inputSchema: { projectRoot: projectRootSchema },
      annotations: additive,
    },
    async ({ projectRoot }) => {
      try {
        pendingLoginController?.abort();
        await logoutCliSession(
          getLocalConfiguration(
            projectRoot ? resolveProjectRoot(projectRoot) : undefined
          )
        );

        return ok({ status: 'signed-out' });
      } catch (error) {
        return fail('Sign out', error);
      }
    }
  );
};

/**
 * Registers the tool describing the authenticated identity.
 *
 * @param server - MCP server.
 * @param options - Tool loader options.
 */
export const loadSessionTool = (
  server: McpServer,
  options: APIToolsOptions = {}
): void => {
  createAPIToolRegistrar(server, options)(
    'intlayer-session-get',
    'Get the signed-in user, what the session reaches (`scope`: user, organization or project) and when it expires, with the selected organization, project and environment, and the environments of the project. With several access keys, also lists the project of each one, to pass as `projectId`. Fails when no project is selected: select or create one.',
    {},
    readOnly,
    async (api) => {
      const { data } = await api.oAuth.getCliSessionMe();

      if (!data) throw new Error('The session is not valid anymore.');

      const { user, organization, project, environment, scope, expiresAt } =
        data;
      const accessKeyProjects = await getAccessKeyProjects(options);

      return {
        data: {
          scope,
          expiresAt,
          ...(accessKeyProjects.length > 1 && { accessKeyProjects }),
          user: user && { name: user.name, email: user.email },
          organization: organization && {
            id: organization.id,
            name: organization.name,
          },
          project: { id: project.id, name: project.name },
          environment: environment && {
            id: environment.id,
            name: environment.name,
          },
          environments: project.environments?.map(
            ({ id, name, isDefault }) => ({
              id,
              name,
              isDefault,
            })
          ),
        },
      };
    }
  );
};
