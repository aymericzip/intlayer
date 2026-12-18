import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import type { DictionaryAPI } from '@intlayer/api';
import { extractBrowserConfiguration } from '@intlayer/config/client';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizeKey, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import packageJson from '@intlayer/config/package.json' with { type: 'json' };
import {
  LIVE_ROUTE_PREFIX,
  LIVE_SYNC_URL_ENVIRONMENT_VARIABLE,
} from '@intlayer/core/live';
import { loadRemoteDictionaries } from '@intlayer/engine/build';
import { type ParallelHandle, runParallel } from '@intlayer/engine/utils';
import { IntlayerEventListener } from './IntlayerEventListener';
import {
  createLiveDictionaryRoutes,
  LIVE_CORS_HEADERS,
} from './liveDictionaries';
import { createLiveFlagSync } from './liveFlags';
import {
  createLiveProxy,
  getLiveRoutePath,
  checkLiveSyncURL,
  parseLiveProxyPorts,
} from './liveProxy';
import { createLiveServerState } from './liveServerState';
import { createLiveStateRoutes } from './liveStateRoutes';

type LiveSyncOptions = {
  /** `<public>:<application>` (`3000:4143`): proxy mode. */
  ports?: string;
  with?: string | string[];
  configOptions?: GetConfigurationOptions;
};

/**
 * `intlayer live`: serves the content and flags changed in the CMS since the
 * build, held in memory (`.intlayer` is only read).
 * - `intlayer live`: live routes on `editor.liveSyncPort`;
 * - `intlayer live 3000:4143 --with 'next start'`: one port. The application
 *   listens on 4143 (`PORT`), port 3000 serves it and the live routes under
 *   `/_intlayer`.
 */
export const liveSync = async (options?: LiveSyncOptions) => {
  const configuration = getConfiguration(options?.configOptions);
  const appLogger = getAppLogger(configuration);
  const { liveSyncPort } = configuration.editor;

  const proxyPorts = parseLiveProxyPorts(options?.ports);

  if (options?.ports && !proxyPorts) {
    appLogger(
      `Invalid ports "${options.ports}": expected <public port>:<application port>, such as 3000:4143`,
      { level: 'error' }
    );
    process.exit(1);
  }

  const liveSyncURLIssue = configuration.editor.liveSync
    ? checkLiveSyncURL(
        configuration.editor.liveSyncURL,
        proxyPorts,
        liveSyncPort
      )
    : undefined;

  if (liveSyncURLIssue) {
    appLogger(liveSyncURLIssue.message, { level: liveSyncURLIssue.level });

    if (liveSyncURLIssue.level === 'error') process.exit(1);
  }

  const listenPort = proxyPorts?.publicPort ?? liveSyncPort;
  // Origin the `--with` application server reaches `intlayer live` at
  const internalLiveSyncURL = `http://127.0.0.1:${listenPort}`;

  const liveServerState = createLiveServerState(configuration);
  const liveFlagSync = createLiveFlagSync(
    configuration,
    liveServerState.setFlagValues,
    liveServerState.setFlagDefinitions
  );
  const liveDictionaryRoutes = createLiveDictionaryRoutes(
    configuration,
    liveServerState
  );
  const liveStateRoutes = createLiveStateRoutes(liveServerState);
  const liveProxy = proxyPorts
    ? createLiveProxy(proxyPorts.applicationPort)
    : undefined;

  let parallelProcess: ParallelHandle | null = null;
  let eventListener: IntlayerEventListener | null = null;

  const handleLiveRequest = (req: IncomingMessage, res: ServerResponse) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, LIVE_CORS_HEADERS);
      res.end();
      return;
    }

    if (liveStateRoutes.handleRequest(req, res)) return;
    if (liveDictionaryRoutes.handleRequest(req, res)) return;

    if (req.url === '/configuration') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...LIVE_CORS_HEADERS,
      });
      // Public fields only: never the CMS secret nor the AI key
      res.end(JSON.stringify(extractBrowserConfiguration(configuration)));
      return;
    }

    if (req.url === '/health') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
      });
      res.end(JSON.stringify({ status: 'ok' }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  };

  const handleRequest = (req: IncomingMessage, res: ServerResponse) => {
    const livePath = getLiveRoutePath(req.url);

    // Proxy mode: everything outside `/_intlayer` goes to the application.
    // Own port: unprefixed routes still answer applications built before
    // the prefix.
    if (liveProxy && livePath === undefined) {
      liveProxy.handleRequest(req, res);
      return;
    }

    if (livePath !== undefined) req.url = livePath;

    handleLiveRequest(req, res);
  };

  const server = createServer((req, res) => {
    try {
      handleRequest(req, res);
    } catch (error) {
      // One failing request must never stop the server (and its `--with` app)
      appLogger(`Live sync request ${req.url} failed: ${String(error)}`, {
        level: 'error',
      });

      if (!res.headersSent) res.writeHead(500);
      res.end();
    }
  });

  server.on('upgrade', (req, socket, head) => {
    if (liveProxy) liveProxy.handleUpgrade(req, socket, head);
    else socket.destroy();
  });

  // Open the public port first: the application must never wait for the CMS
  server.on('error', (error: NodeJS.ErrnoException) => {
    appLogger(
      error.code === 'EADDRINUSE'
        ? `Port ${listenPort} is already in use`
        : `Live sync server failed: ${error.message}`,
      { level: 'error' }
    );
    parallelProcess?.kill();
    process.exit(1);
  });

  const listening = new Promise<void>((resolve) =>
    server.listen(listenPort, resolve)
  );

  // Dictionaries rebuilt by `intlayer build`, `intlayer watch` or the bundler
  // plugin: followed from the start, not after the CMS answers
  liveServerState.startWatching();

  if (options?.with) {
    parallelProcess = runParallel(options.with, {
      env: {
        [LIVE_SYNC_URL_ENVIRONMENT_VARIABLE]: internalLiveSyncURL,
        ...(proxyPorts && { PORT: String(proxyPorts.applicationPort) }),
      },
    });
    // Handle the promise to avoid unhandled rejection
    parallelProcess.result.catch(() => {
      // Parallel process failed or was terminated
    });
  }

  const canReachCMS = Boolean(
    configuration.editor.liveSync &&
    configuration.editor.backendURL &&
    configuration.editor.clientId &&
    configuration.editor.clientSecret
  );

  // Feature flags: CMS values first, then `.intlayer/flag/flags.json`
  await liveFlagSync.start({ pullFromBackend: canReachCMS });

  if (canReachCMS) {
    // CMS changes made between the build and now
    const remoteDictionaries = await loadRemoteDictionaries(
      configuration,
      undefined,
      {
        onError: (error) =>
          appLogger(
            `Failed to fetch the dictionaries of the CMS, serving the build: ${error.message}`,
            { level: 'warn' }
          ),
      }
    );

    if (remoteDictionaries.length > 0) {
      liveServerState.applyRemoteDictionaries(remoteDictionaries);
    }

    eventListener = new IntlayerEventListener(configuration);

    eventListener.onConnectionOpen = () =>
      appLogger(
        `Live sync connection ${colorize('established', ANSIColors.GREEN)}`
      );

    eventListener.onConnectionError = (error) => {
      const message = (error as { message?: string }).message;

      appLogger(`Live sync connection error: ${message ?? 'Unknown error'}`, {
        level: 'warn',
      });

      // A server restart: the listener reconnects by itself
      if (message?.includes('terminated') || message?.includes('closed')) {
        appLogger(
          'Server connection was terminated, automatic reconnection will be attempted...'
        );
      }
    };

    const applyDictionary = (dictionary: DictionaryAPI) => {
      appLogger(`Dictionary ${dictionary.key} changed in the CMS`);
      liveServerState.applyRemoteDictionaries([dictionary]);
    };

    eventListener.onDictionaryAdded = applyDictionary;
    eventListener.onDictionaryChange = applyDictionary;
    eventListener.onDictionaryDeleted = (dictionary) => {
      appLogger(`Dictionary ${dictionary.key} deleted from the CMS`);
      liveServerState.removeRemoteDictionary(dictionary);
    };
    eventListener.onFlagChange = (flag) => liveFlagSync.applyFlagChange(flag);
    eventListener.onFlagDeleted = (flag) => {
      appLogger(
        `Feature flag ${colorizeKey(flag.key)} deleted from the CMS: its current value stays`
      );
      liveFlagSync.applyFlagDeletion(flag).catch((error) =>
        appLogger(`Failed to apply a deleted flag: ${String(error)}`, {
          level: 'warn',
        })
      );
    };

    try {
      await eventListener.initialize();
    } catch (error) {
      appLogger(
        `Failed to connect to the CMS: ${error instanceof Error ? error.message : String(error)}`,
        { level: 'error' }
      );
    }
  } else if (!configuration.editor.liveSync) {
    appLogger(
      `Live sync is ${colorize('disabled', ANSIColors.RED)}. Please enable it in the configuration (${colorize('editor.liveSync', ANSIColors.BLUE)}).`
    );
  } else if (
    !configuration.editor.clientId ||
    !configuration.editor.clientSecret
  ) {
    appLogger(
      'Missing client credentials for live sync. Please configure clientId and clientSecret'
    );
  }

  const getLiveSyncParam = () =>
    configuration.editor.liveSync
      ? '\x1b[32m✓ Enabled\x1b[0m'
      : '\x1b[31m✗ Disabled\x1b[0m';

  await listening;

  const dictionaryCount = Object.keys(
    liveServerState.getState().dictionaries ?? {}
  ).length;

  console.log(`
      \x1b[1;90mINTLAYER v${packageJson.version}\x1b[0m

      ${
        proxyPorts
          ? `Application served at:           \x1b[90mhttp://localhost:${proxyPorts.publicPort}\x1b[0m (proxy to port ${proxyPorts.applicationPort})
      Live routes:                     \x1b[90mhttp://localhost:${proxyPorts.publicPort}${LIVE_ROUTE_PREFIX}\x1b[0m`
          : `Live routes:                     \x1b[90mhttp://localhost:${liveSyncPort}${LIVE_ROUTE_PREFIX}\x1b[0m`
      }
      - Backend URL:                   \x1b[90m${configuration.editor.backendURL ?? '-'}\x1b[0m
      - Live sync:                     ${getLiveSyncParam()}
      - Dictionaries:                  ${dictionaryCount || '-'}
      - Feature flags:                 ${Object.keys(liveFlagSync.getValues()).length || '-'}
      - Parallel process:              ${options?.with ? `\x1b[90m${Array.isArray(options.with) ? options.with.join(' ') : options.with}\x1b[0m` : '-'}
      - Access key:                    ${configuration.editor.clientId ?? '-'}
      `);

  let isCleanedUp = false;

  // Stops the child process and the CMS connection with the main process
  const cleanup = () => {
    if (isCleanedUp) return;

    isCleanedUp = true;
    eventListener?.cleanup();
    liveFlagSync.stop();
    liveStateRoutes.stop();
    liveServerState.stopWatching();
    parallelProcess?.kill();

    server.close(() => {
      appLogger('Live sync server stopped');
      process.exit(0);
    });
  };

  // Handle process termination signals
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
};
