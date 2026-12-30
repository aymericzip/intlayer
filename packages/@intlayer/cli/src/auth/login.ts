import { randomBytes } from 'node:crypto';
import http from 'node:http';
import { URL } from 'node:url';
import { getIntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizePath, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { logConfigDetails } from '@intlayer/engine/cli';
import type { IntlayerConfig } from '@intlayer/types/config';
import { detectGitRepository } from '../utils/detectGitRepository';
import { detectProjectFeatures } from '../utils/detectProjectFeatures';
import { focusTerminal } from '../utils/focusTerminal';
import { getLocalProjectName } from '../utils/getLocalProjectName';
import { openBrowser } from '../utils/openBrowser';
import { toProjectConfigurationPush } from '../utils/toProjectConfiguration';
import { buildCallbackPage, type CallbackPageOptions } from './callbackPage';
import { writeCliSessionToken } from './sessionToken';
import { getRepositorySearchParams } from './setupRepository';

/** `.env` lines holding the access key credentials. */
const buildEnvFileContent = (clientId: string, clientSecret: string): string =>
  [
    `INTLAYER_CLIENT_ID=${clientId}`,
    `INTLAYER_CLIENT_SECRET=${clientSecret}`,
  ].join('\n');

type LoginOptions = {
  studioUrl?: string;
  configOptions?: GetConfigurationOptions;
  /**
   * When false, do not call process.exit(0) after a successful login so the
   * caller can continue (e.g. retry a command inline, or finish an interactive
   * setup). Defaults to true to preserve existing standalone-login behaviour.
   */
  exitAfter?: boolean;
  /**
   * Invoked with the access-key credentials when the login flow returns a
   * `clientId` / `clientSecret` pair. When provided, the caller takes ownership
   * of persisting the credentials (e.g. writing them to `.env` and enabling the
   * editor in the config), so the default manual-setup instructions are skipped.
   */
  onCredentials?: (credentials: {
    clientId: string;
    clientSecret: string;
  }) => void | Promise<void>;
  /**
   * Aborts a login still waiting for the browser callback: the callback
   * server is shut down and the returned promise resolves.
   */
  signal?: AbortSignal;
  /**
   * Receives the URL opened in the browser, for a caller whose logs the user
   * does not see (ex: the MCP server) to show it.
   */
  onLoginUrl?: (loginUrl: string) => void;
};

type LoginAuthentication =
  | { sessionToken: string }
  | { clientId: string; clientSecret: string };

/**
 * Loads the local configuration into the Studio project the browser just
 * created, so it does not start empty. Failures only warn: the login itself
 * succeeded and `intlayer push` can be run later.
 */
const pushLocalConfiguration = async (
  configuration: IntlayerConfig,
  authentication: LoginAuthentication,
  logger: ReturnType<typeof getAppLogger>
): Promise<void> => {
  logger('Loading your local configuration into the new Studio project...');

  try {
    const intlayerAPI =
      'sessionToken' in authentication
        ? getIntlayerAPIProxy(
            undefined,
            configuration,
            authentication.sessionToken
          )
        : getIntlayerAPIProxy(undefined, {
            ...configuration,
            auth: {
              ...configuration.auth,
              clientId: authentication.clientId,
              clientSecret: authentication.clientSecret,
            },
          });

    const result = await intlayerAPI.project.pushProjectConfiguration(
      toProjectConfigurationPush(configuration)
    );

    if (!result.data) throw new Error('empty response');

    logger('Local configuration loaded into the Studio project.');
  } catch (error) {
    logger(
      `Could not load the local configuration (${
        error instanceof Error ? error.message : String(error)
      }). Run ${colorize('npx intlayer config push', ANSIColors.CYAN)} to retry.`,
      { level: 'warn' }
    );
  }
};

export const login = async (options: LoginOptions = {}) => {
  const configuration = getConfiguration(options.configOptions);
  logConfigDetails(options?.configOptions);

  const logger = getAppLogger(configuration);

  const studioUrl = options.studioUrl ?? configuration.studio.url;

  // Sent back by the login page: proves the callback answers this login
  const state = randomBytes(16).toString('hex');

  return new Promise<void>((resolve) => {
    /**
     * Sends the success page, then shuts the callback server down. Open
     * keep-alive sockets are dropped: `server.close` alone waits for the
     * browser to release them, which would leave the login pending forever.
     */
    const completeLogin = (
      response: http.ServerResponse,
      pageOptions: Omit<CallbackPageOptions, 'title'>
    ): void => {
      response.writeHead(200, {
        'Content-Type': 'text/html',
        Connection: 'close',
      });
      response.end(
        buildCallbackPage({ title: 'Login successful', ...pageOptions }),
        async () => {
          server.close();
          server.closeAllConnections();

          // The page still has an access key to copy: leave it in front
          if (!pageOptions.envFileContent) await focusTerminal();

          resolve();

          if (options.exitAfter !== false) {
            process.exit(0);
          }
        }
      );
    };

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url ?? '', `http://${req.headers.host}`);

      // Set CORS headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      if (url.pathname === '/callback') {
        // Any web page can call this port: without the check, it could bind
        // the project to the access key of someone else
        if (url.searchParams.get('state') !== state) {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end('Invalid state');
          return;
        }

        const sessionToken = url.searchParams.get('sessionToken');
        const sessionExpiresAt = url.searchParams.get('expiresAt');
        const clientId = url.searchParams.get('clientId');
        const clientSecret = url.searchParams.get('clientSecret');
        // Set by the browser when the selected project has no configuration
        // yet (ex: it was just created during this login)
        const shouldPushConfiguration =
          url.searchParams.get('pushConfiguration') === 'true';

        if (sessionToken && sessionExpiresAt) {
          logger('');
          logger('Log in successful. Session token received.');
          logger('');

          logger(
            colorize(
              `Token expires at: ${new Date(sessionExpiresAt).toLocaleString()}`,
              ANSIColors.GREY
            )
          );

          await writeCliSessionToken(
            configuration,
            sessionToken,
            new Date(sessionExpiresAt)
          );

          if (shouldPushConfiguration) {
            await pushLocalConfiguration(
              configuration,
              { sessionToken },
              logger
            );
          }

          if (options.onCredentials) {
            logger(
              'A session token does not configure Studio: run `intlayer login` again and pick an access key to store the credentials in your .env.',
              { level: 'warn' }
            );
          }

          completeLogin(res, {
            message: `The CLI is connected until ${new Date(sessionExpiresAt).toLocaleDateString('en', { dateStyle: 'long' })}. You can close this tab and return to your terminal.`,
          });
          return;
        }

        if (clientId && clientSecret) {
          if (options.onCredentials) {
            // The caller persists the credentials itself (e.g. interactive
            // init writing `.env` and enabling the editor in the config).
            logger('');
            logger('Log in successful. Configuring Intlayer Studio...');

            try {
              await options.onCredentials({ clientId, clientSecret });
            } catch (error) {
              logger(
                `Failed to persist the Studio credentials automatically: ${
                  error instanceof Error ? error.message : String(error)
                }`,
                { level: 'error' }
              );
            }
          } else {
            logger('');
            logger('Log in successful. Client ID and Client Secret received.');

            logger('');
            logger([
              '1. Insert the Client ID and Client Secret in your',
              colorizePath('.env'),
              'file:',
            ]);
            logger(
              colorize('--------------------------------', ANSIColors.GREY_DARK)
            );
            logger(
              [
                colorize('INTLAYER_CLIENT_ID=', ANSIColors.GREY_LIGHT),
                colorize(clientId, ANSIColors.BLUE),
              ].join('')
            );
            logger(
              [
                colorize('INTLAYER_CLIENT_SECRET=', ANSIColors.GREY_LIGHT),
                colorize(clientSecret, ANSIColors.BLUE),
              ].join('')
            );
            logger(
              colorize('--------------------------------', ANSIColors.GREY_DARK)
            );
            logger('');
            logger('2. Insert in your Intlayer configuration file:');
            logger(
              colorize('--------------------------------', ANSIColors.GREY_DARK)
            );
            [
              `${ANSIColors.GREY_LIGHT}{`,
              `  auth: {`,
              `     clientId: ${colorize('process.env.INTLAYER_CLIENT_ID', ANSIColors.BLUE, ANSIColors.GREY_LIGHT)},`,
              `     clientSecret: ${colorize('process.env.INTLAYER_CLIENT_SECRET', ANSIColors.BLUE, ANSIColors.GREY_LIGHT)},`,
              `  },`,
              `  editor: {`,
              `     enabled: true,`,
              `  },`,
              `  studio: {`,
              `     url: '${colorizePath(studioUrl!, undefined, ANSIColors.GREY_LIGHT)}',`,
              `  },`,
              `}`,
            ].forEach((line) => {
              logger(line);
            });
            logger(
              colorize('--------------------------------', ANSIColors.GREY_DARK)
            );
          }

          if (shouldPushConfiguration) {
            await pushLocalConfiguration(
              configuration,
              { clientId, clientSecret },
              logger
            );
          }

          completeLogin(
            res,
            options.onCredentials
              ? {
                  // The caller already persisted the credentials
                  message:
                    'The CLI is connected with your access key. You can close this tab and return to your terminal.',
                }
              : {
                  message:
                    'Copy your access key into your project, then return to your terminal.',
                  envFileContent: buildEnvFileContent(clientId, clientSecret),
                }
          );
        } else {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end('Missing parameters');
        }
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
      }
    });

    const abortLogin = (): void => {
      server.close();
      server.closeAllConnections();
      resolve();
    };

    if (options.signal?.aborted) {
      resolve();
      return;
    }

    options.signal?.addEventListener('abort', abortLogin, { once: true });
    server.on('close', () =>
      options.signal?.removeEventListener('abort', abortLogin)
    );

    server.listen(0, () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;

      const websiteUrl =
        studioUrl ?? process.env.INTLAYER_SITE_URL ?? 'http://localhost:3000';
      const backendUrl = configuration.auth.backendURL ?? '';
      // Lets the page offer a one-click project for this local repository
      const { baseDir } = configuration.system;
      const detectedRepository = detectGitRepository(baseDir);
      const searchParams = getRepositorySearchParams(detectedRepository);

      searchParams.set('port', String(port));
      searchParams.set('state', state);
      searchParams.set('backendUrl', backendUrl);
      searchParams.set(
        'projectName',
        getLocalProjectName(baseDir, detectedRepository?.repository)
      );

      // Rights the page checks when an access key is created
      const features = detectProjectFeatures(configuration);
      if (features.length > 0) {
        searchParams.set('features', features.join(','));
      }

      const loginUrl = `${websiteUrl}/auth/cli-login?${searchParams.toString()}`;

      logger('Opening browser for login...');
      logger(`If browser does not open, visit: ${colorizePath(loginUrl)}`);

      options.onLoginUrl?.(loginUrl);
      openBrowser(loginUrl);
    });
  });
};
