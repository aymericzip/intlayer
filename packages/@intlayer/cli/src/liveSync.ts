import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import { resolve } from 'node:path';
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
  LIVE_BOOT_SNAPSHOT_ENVIRONMENT_VARIABLE,
  LIVE_ROUTE_PREFIX,
  LIVE_SYNC_URL_ENVIRONMENT_VARIABLE,
} from '@intlayer/core/live';
import { loadRemoteDictionaries } from '@intlayer/engine/build';
import { type ParallelHandle, runParallel } from '@intlayer/engine/utils';
import { IntlayerEventListener } from './IntlayerEventListener';
import { createLiveDatabaseFunctions } from './liveDatabaseFunctions';
import { createLiveDatabaseReads } from './liveDatabaseReads';
import {
  createLiveDictionaryRoutes,
  LIVE_CORS_HEADERS,
} from './liveDictionaries';
import { createLiveFlagSync } from './liveFlags';
import { createLiveHealthMonitor } from './liveHealth';
import { isAllowedLiveOrigin } from './liveOrigin';
import {
  createLiveProxy,
  getLiveRoutePath,
  checkLiveSyncURL,
  parseLiveProxyPorts,
} from './liveProxy';
import { createLiveServerState } from './liveServerState';
import {
  createLiveBootFile,
  type LiveBootFile,
  readStudioSnapshot,
  writeStudioSnapshot,
} from './liveSnapshot';
import { createLiveStateRoutes } from './liveStateRoutes';

/**
 * Longest time the `--with` application waits for Studio, so its first render
 * serves the current content. Later, it receives the changes once started.
 */
const STUDIO_START_TIMEOUT_MS = 3000;

/** Delay grouping the writes of a burst of changes. */
const SNAPSHOT_WRITE_DELAY_MS = 500;

/** `code` is a string when the process could not start (`ENOENT`). */
type ProcessFailure = { code?: number | string | null };

type LiveSyncOptions = {
  /** `<public>:<application>` (`3000:4143`): proxy mode. */
  ports?: string;
  with?: string | string[];
  /** File keeping Studio content between two runs. */
  snapshot?: string;
  configOptions?: GetConfigurationOptions;
};

/**
 * `intlayer live`: serves the content and flags changed in Studio since the
 * build, held in memory (`.intlayer` is only read).
 * - `intlayer live`: live routes on `liveContent.port`;
 * - `intlayer live 3000:4143 --with 'next start'`: one port. The application
 *   listens on 4143 (`PORT`), port 3000 serves it and the live routes under
 *   `/_intlayer`.
 *
 * Stops with the application, with its exit code.
 */
export const liveSync = async (options?: LiveSyncOptions) => {
  const configuration = getConfiguration(options?.configOptions);
  const appLogger = getAppLogger(configuration);
  const { port: liveSyncPort } = configuration.liveContent;

  const proxyPorts = parseLiveProxyPorts(options?.ports);

  if (options?.ports && !proxyPorts) {
    appLogger(
      `Invalid ports "${options.ports}": expected <public port>:<application port>, such as 3000:4143`,
      { level: 'error' }
    );
    process.exit(1);
  }

  const liveSyncURLIssue = configuration.liveContent.enabled
    ? checkLiveSyncURL(configuration.liveContent.url, proxyPorts, liveSyncPort)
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
  const liveDatabaseFunctions = createLiveDatabaseFunctions(configuration);
  const liveDatabaseReads = createLiveDatabaseReads(configuration);
  const liveProxy = proxyPorts
    ? createLiveProxy(
        proxyPorts.applicationPort,
        undefined,
        configuration.liveContent.enabled
          ? liveServerState.getChangedRevisions
          : undefined
      )
    : undefined;

  const liveHealthMonitor = createLiveHealthMonitor(
    proxyPorts?.applicationPort
  );

  let parallelProcess: ParallelHandle | null = null;
  let eventListener: IntlayerEventListener | null = null;
  let liveBootFile: LiveBootFile | undefined;
  let snapshotTimer: NodeJS.Timeout | undefined;
  let isCleanedUp = false;

  /** Stops everything the command started, once. */
  const cleanup = () => {
    if (isCleanedUp) return;

    isCleanedUp = true;
    clearTimeout(snapshotTimer);
    eventListener?.cleanup();
    liveFlagSync.stop();
    liveStateRoutes.stop();
    liveServerState.stopWatching();
    parallelProcess?.kill();
    liveBootFile?.remove();
  };

  const handleLiveRequest = (req: IncomingMessage, res: ServerResponse) => {
    if (!isAllowedLiveOrigin(req, configuration.auth)) {
      // Never cached: a CDN would serve it to the application too
      res.writeHead(403, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('Origin not allowed: see auth.applicationURL');
      return;
    }

    if (req.method === 'OPTIONS') {
      const requestedHeaders = req.headers['access-control-request-headers'];

      res.writeHead(204, {
        ...LIVE_CORS_HEADERS,
        // Those of `configureDBFunctions({ headers })`
        ...(requestedHeaders && {
          'Access-Control-Allow-Headers': requestedHeaders,
        }),
      });
      res.end();
      return;
    }

    if (req.url?.split('?')[0] === '/health') {
      void liveHealthMonitor.getHealth().then((health) => {
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          ...LIVE_CORS_HEADERS,
        });
        res.end(JSON.stringify(health));
      });
      return;
    }

    liveHealthMonitor.recordRequest(req);

    if (liveStateRoutes.handleRequest(req, res)) return;
    if (liveDictionaryRoutes.handleRequest(req, res)) return;
    if (liveDatabaseFunctions.handleRequest(req, res)) return;
    if (liveDatabaseReads.handleRequest(req, res)) return;

    if (req.url === '/configuration') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...LIVE_CORS_HEADERS,
      });
      // Public fields only: never Studio secret nor the AI key
      res.end(JSON.stringify(extractBrowserConfiguration(configuration)));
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

  // Open the public port first: requests get a `503` until the application
  // listens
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

  const listening = new Promise<void>((resolveListening) =>
    server.listen(listenPort, resolveListening)
  );

  // Dictionaries rebuilt by `intlayer build`, `intlayer watch` or the bundler
  // plugin: followed from the start, not after Studio answers
  liveServerState.startWatching();

  const stopServer = () => {
    if (isCleanedUp) return;

    cleanup();
    server.close(() => {
      appLogger('Live sync server stopped');
      process.exit(0);
    });
  };

  // Stops the child process and Studio connection with the main process
  process.on('SIGINT', stopServer);
  process.on('SIGTERM', stopServer);
  process.on('exit', cleanup);

  const canReachCMS = Boolean(
    configuration.liveContent.enabled &&
    configuration.auth.backendURL &&
    configuration.auth.clientId &&
    configuration.auth.clientSecret
  );

  const snapshotPath = options?.snapshot
    ? resolve(options.snapshot)
    : undefined;
  const studioSnapshot =
    canReachCMS && snapshotPath
      ? readStudioSnapshot(snapshotPath, configuration.system.dictionariesDir)
      : undefined;

  if (studioSnapshot) {
    liveServerState.replaceRemoteDictionaries(studioSnapshot.dictionaries);
  }

  /** Whether Studio answered: before, the saved content must be kept. */
  let hasStudioContent = false;

  /** Saves the live content, for the application and for the next run. */
  const writeSnapshots = async () => {
    try {
      await liveBootFile?.write();

      if (snapshotPath && hasStudioContent) {
        await writeStudioSnapshot(snapshotPath, {
          dictionaries: liveServerState.getRemoteDictionaries(),
          flags: liveFlagSync.getRemoteFlags(),
        });
      }
    } catch (error) {
      appLogger(`Failed to save the live content: ${String(error)}`, {
        level: 'warn',
      });
    }
  };

  const scheduleSnapshots = () => {
    if (isCleanedUp) return;

    clearTimeout(snapshotTimer);
    snapshotTimer = setTimeout(writeSnapshots, SNAPSHOT_WRITE_DELAY_MS);
  };

  liveServerState.subscribe(scheduleSnapshots);

  /** Applies the Studio changes made since the build, or while offline. */
  const syncDictionaries = async () => {
    let hasFailed = false;
    const missingKeys = new Set<string>();

    const remoteDictionaries = await loadRemoteDictionaries(
      configuration,
      (statuses) => {
        for (const { dictionaryKey, status } of statuses) {
          if (status === 'error') missingKeys.add(dictionaryKey);
        }
      },
      {
        // Only the changes are fetched: each connection syncs again
        knownDictionaries: liveServerState.getRemoteDictionaries(),
        onError: (error) => {
          hasFailed = true;
          appLogger(
            `Failed to fetch the dictionaries of Studio, keeping the current ones: ${error.message}`,
            { level: 'warn' }
          );
        },
      }
    );

    if (hasFailed) return;

    // Not received is not deleted: these keys keep their current content
    if (missingKeys.size > 0) {
      appLogger(
        `Failed to fetch ${[...missingKeys].map((key) => colorizeKey(key)).join(', ')} from Studio, keeping the current content`,
        { level: 'warn' }
      );
      liveServerState.applyRemoteDictionaries(remoteDictionaries);
      return;
    }

    liveServerState.replaceRemoteDictionaries(remoteDictionaries);
    hasStudioContent = true;
    // Saved even when nothing changed: the content is confirmed as of now
    scheduleSnapshots();
  };

  // Feature flags: Studio values first, then `.intlayer/flag/flags.json`
  const initialSync = Promise.all([
    liveFlagSync.start({
      pullFromBackend: canReachCMS,
      savedFlags: studioSnapshot?.flags,
    }),
    canReachCMS && syncDictionaries(),
  ]);

  if (options?.with) {
    await Promise.race([
      initialSync,
      new Promise((resolveTimeout) => {
        setTimeout(resolveTimeout, STUDIO_START_TIMEOUT_MS).unref();
      }),
    ]);

    liveBootFile = await createLiveBootFile(configuration, liveServerState);

    if (isCleanedUp) {
      liveBootFile?.remove();
      return;
    }

    parallelProcess = runParallel(options.with, {
      env: {
        [LIVE_SYNC_URL_ENVIRONMENT_VARIABLE]: internalLiveSyncURL,
        ...(liveBootFile && {
          [LIVE_BOOT_SNAPSHOT_ENVIRONMENT_VARIABLE]: liveBootFile.path,
        }),
        ...(proxyPorts && { PORT: String(proxyPorts.applicationPort) }),
      },
    });

    // Without its application, stop too: Docker or the process manager then
    // sees the failure and restarts both
    parallelProcess.result.then(
      () => {
        // Own port: the command may be a short task run next to the server
        if (isCleanedUp || !proxyPorts) return;

        appLogger('The application stopped: stopping intlayer live');
        cleanup();
        process.exit(0);
      },
      (failure: ProcessFailure) => {
        if (isCleanedUp) return;

        const exitCode = typeof failure.code === 'number' ? failure.code : 1;

        appLogger(
          `The application stopped with code ${exitCode}: stopping intlayer live`,
          { level: 'error' }
        );
        cleanup();
        process.exit(exitCode);
      }
    );
  }

  await initialSync;

  if (canReachCMS) {
    // Awaited by the changes received meanwhile: they are the most recent
    let resync: Promise<unknown> = Promise.resolve();
    eventListener = new IntlayerEventListener(configuration);

    eventListener.onLiveCheck = liveHealthMonitor.setLastCheckId;
    eventListener.onDatabaseChange = liveDatabaseReads.invalidate;

    eventListener.onConnectionOpen = () => {
      liveHealthMonitor.setStudioConnected(true);
      liveDatabaseReads.setConnected(true);
      appLogger(
        `Live sync connection ${colorize('established', ANSIColors.GREEN)}`
      );

      // Changes made while disconnected were not received
      resync = Promise.all([syncDictionaries(), liveFlagSync.resync()]).catch(
        (error) =>
          appLogger(`Failed to sync with Studio: ${String(error)}`, {
            level: 'warn',
          })
      );
    };

    eventListener.onConnectionError = (error) => {
      liveHealthMonitor.setStudioConnected(false);
      liveDatabaseReads.setConnected(false);
      const message = (error as { message?: string }).message;

      appLogger(`Live sync connection error: ${message ?? 'Unknown error'}`, {
        level: 'warn',
      });
    };

    const applyDictionary = async (dictionary: DictionaryAPI) => {
      await resync;
      appLogger(`Dictionary ${dictionary.key} changed in Studio`);
      liveServerState.applyRemoteDictionaries([dictionary]);
    };

    eventListener.onDictionaryAdded = applyDictionary;
    eventListener.onDictionaryChange = applyDictionary;
    eventListener.onDictionaryDeleted = async (dictionary) => {
      await resync;
      appLogger(`Dictionary ${dictionary.key} deleted from Studio`);
      liveServerState.removeRemoteDictionary(dictionary);
    };
    eventListener.onFlagChange = async (flag) => {
      await resync;
      await liveFlagSync.applyFlagChange(flag);
    };
    eventListener.onFlagDeleted = async (flag) => {
      await resync;
      appLogger(
        `Feature flag ${colorizeKey(flag.key)} deleted from Studio: its current value stays`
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
        `Failed to connect to Studio: ${error instanceof Error ? error.message : String(error)}`,
        { level: 'error' }
      );
    }
  } else if (!configuration.liveContent.enabled) {
    appLogger(
      `Live Content is ${colorize('disabled', ANSIColors.RED)}. Please enable it in the configuration (${colorize('liveContent.enabled', ANSIColors.BLUE)}).`
    );
  } else if (!configuration.auth.clientId || !configuration.auth.clientSecret) {
    appLogger(
      'Missing client credentials for live sync. Please configure clientId and clientSecret'
    );
  }

  const getLiveSyncParam = () =>
    configuration.liveContent.enabled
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
      - Backend URL:                   \x1b[90m${configuration.auth.backendURL ?? '-'}\x1b[0m
      - Live sync:                     ${getLiveSyncParam()}
      - Dictionaries:                  ${dictionaryCount || '-'}
      - Feature flags:                 ${Object.keys(liveFlagSync.getValues()).length || '-'}
      - Parallel process:              ${options?.with ? `\x1b[90m${Array.isArray(options.with) ? options.with.join(' ') : options.with}\x1b[0m` : '-'}
      - Access key:                    ${configuration.auth.clientId ?? '-'}
      `);
};
