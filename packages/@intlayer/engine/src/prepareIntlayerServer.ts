import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import { isOutdatedProjectError } from './assertV10Project';
import { getEnginePlugins } from './catalog/getEnginePlugins';
import { listContentFiles } from './listDictionariesPath';
import { isRemoteDictionariesEnabled } from './loadDictionaries/isRemoteDictionariesEnabled';
import { prepareIntlayer } from './prepareIntlayer';
import { prepareMemoryOutput } from './prepareMemoryOutput';
import { getProcessChainCommands } from './utils/getProcessChainCommands';
import { hasDictionariesEntry, isOutputServable } from './utils/outputVersion';
import { startContentWatcher } from './utils/startContentWatcher';

/**
 * Explicit override, for any setup the detection below does not recognise:
 * `INTLAYER_WATCH=true` forces the content watcher on, `INTLAYER_WATCH=false`
 * forces it off.
 */
export const INTLAYER_WATCH_ENV_VAR = 'INTLAYER_WATCH';

/** Runtime flags that restart or reload the process on file changes. */
const WATCH_MODE_EXEC_ARGUMENTS = ['--watch', '--watch-path', '--hot'];

/**
 * Environment variables set on the child process by a restarting watcher:
 * `node --watch` and `ts-node-dev`.
 */
const WATCH_MODE_ENV_VARS = ['WATCH_REPORT_DEPENDENCIES', 'TS_NODE_DEV'];

/**
 * Package script names that start a dev server (`dev`, `start:dev`,
 * `dev:api`, `watch`…), matched on the `npm_lifecycle_event` that npm, pnpm,
 * yarn and bun set for `<pm> run <script>`.
 */
const DEV_SCRIPT_NAME_PATTERN = /\b(dev|develop|development|watch)\b/;

/**
 * Command lines of the tools that restart a server on file changes, matched on
 * this process and the ones above it. Needed because most of them leave no
 * trace in the child itself.
 *
 * - Dedicated restarters, matched on their executable name (`nodemon`,
 *   `watchexec`, `entr`…).
 * - `tsx watch`, whose watch mode is a subcommand.
 * - Any runtime or CLI given `--watch` / `--hot`: `deno run --watch` (which
 *   restarts in-process), `nest start --watch`, `tsup --watch --onSuccess`…
 * - The `-w` shorthand of build tools that run the server on each rebuild
 *   (`tsdown -w --on-success "node dist/index.mjs"`).
 */
const DEV_WATCHER_COMMAND_PATTERNS = [
  /(^|[\s/])(nodemon|ts-node-dev|tsnd|node-dev|tsc-watch|supervisor|watchexec|entr|chokidar|onchange)(\.c?m?js)?(\s|$)/,
  /(^|[\s/])tsx(\/dist\/cli\.m?js)?\s+watch(\s|$)/,
  /\s--(watch|watch-path|hot)(=|\s|$)/,
  // `-w` alone is too common a flag (`grep -w`), so it only counts after a
  // build tool whose `-w` means watch (`tsdown -w --on-success …`, `tsup -w`).
  /(^|[\s/])(tsdown|tsup|tsc|rollup|rolldown)(\/\S*)?(\s+\S+)*\s+-w(\s|$)/,
];

/**
 * Whether a command line is a watcher that restarts its child on changes.
 *
 * @example
 * ```ts
 * getIsDevWatcherCommand('node /app/node_modules/.bin/nodemon src/index.ts'); // → true
 * getIsDevWatcherCommand('node dist/index.js'); // → false
 * ```
 */
export const getIsDevWatcherCommand = (command: string): boolean =>
  DEV_WATCHER_COMMAND_PATTERNS.some((pattern) => pattern.test(command));

/**
 * Whether this process runs under a watcher that restarts or reloads it
 * (`bun --watch`/`--hot`, `node --watch`, `ts-node-dev`).
 */
const getIsWatchModeProcess = (): boolean =>
  process.execArgv.some((argument) =>
    WATCH_MODE_EXEC_ARGUMENTS.some(
      (flag) => argument === flag || argument.startsWith(`${flag}=`)
    )
  ) || WATCH_MODE_ENV_VARS.some((envVar) => Boolean(process.env[envVar]));

/**
 * Whether a server process runs in development, and so should watch the
 * content declarations.
 *
 * `INTLAYER_WATCH=true|false` decides first, then `NODE_ENV` when set. An unset
 * `NODE_ENV` is not a sign of development (`bun dist/index.mjs` rarely sets
 * it), so the process must then show a positive signal, cheapest first:
 * 1. a runtime watch flag or marker (`bun --watch`/`--hot`, `node --watch`,
 *    `ts-node-dev`);
 * 2. a `dev`-like package script;
 * 3. a restarting watcher in its own command line or its ancestors'
 *    (`deno run --watch`, `nodemon`, `tsx watch`…), for those started
 *    directly rather than through a script.
 */
export const getIsServerDevelopment = async (): Promise<boolean> => {
  const watchOverride = process.env[INTLAYER_WATCH_ENV_VAR]?.toLowerCase();

  if (watchOverride === 'true' || watchOverride === '1') return true;
  if (watchOverride === 'false' || watchOverride === '0') return false;

  const nodeEnv = process.env['NODE_ENV'];

  if (nodeEnv) return nodeEnv === 'development';

  if (getIsWatchModeProcess()) return true;

  if (DEV_SCRIPT_NAME_PATTERN.test(process.env['npm_lifecycle_event'] ?? '')) {
    return true;
  }

  const processChainCommands = await getProcessChainCommands();

  return processChainCommands.some(getIsDevWatcherCommand);
};

/**
 * The dev check of this process, computed once: its answer cannot change for
 * the life of the process, and Fastify, Elysia or Remix may register the
 * integration more than once.
 */
let serverDevelopmentPromise: Promise<boolean> | undefined;

const getIsServerDevelopmentOnce = (): Promise<boolean> => {
  serverDevelopmentPromise ??= getIsServerDevelopment();

  return serverDevelopmentPromise;
};

export type PrepareIntlayerServerOptions = {
  /**
   * How the integration names itself in the watcher lock and in messages, e.g.
   * `express-intlayer`.
   */
  label: string;
  /**
   * Whether to watch the content declarations after preparing them.
   * Defaults to {@link getIsServerDevelopment}.
   */
  watch?: boolean;
};

/** Codes of a write refused by the file system or its permissions. */
const READ_ONLY_ERROR_CODES = ['EROFS', 'EACCES', 'EPERM'];

/** AWS Lambda and Vercel refuse a new directory with ENOENT, not EROFS. */
const isRefusedDirectory = ({ code, syscall }: NodeJS.ErrnoException) =>
  code === 'ENOENT' && syscall === 'mkdir';

const isReadOnlyError = (error: unknown): boolean =>
  error instanceof Error &&
  (READ_ONLY_ERROR_CODES.includes(
    (error as NodeJS.ErrnoException).code ?? ''
  ) ||
    isRefusedDirectory(error));

/** Whether anything can produce dictionaries: files, the CMS or a plugin. */
const hasContentSources = async (
  configuration: IntlayerConfig
): Promise<boolean> =>
  isRemoteDictionariesEnabled(configuration) ||
  (await listContentFiles(configuration)).length > 0 ||
  (await getEnginePlugins(configuration)).some((plugin) =>
    Boolean(plugin.loadDictionaries)
  );

/**
 * Prepares the dictionaries on disk, or in memory when the disk is read-only
 * (a hardened container) and holds nothing that can be served.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param isServable - Whether the disk holds dictionaries of this version.
 * @returns Whether the dictionaries were written, so can be kept in sync.
 */
const prepareServerOutput = async (
  configuration: IntlayerConfig,
  isServable: boolean
): Promise<boolean> => {
  const appLogger = getAppLogger(configuration);

  // An image shipped without its sources: preparing would clean the
  // dictionaries it holds, with nothing to build them again
  if (
    !isServable &&
    hasDictionariesEntry(configuration) &&
    !(await hasContentSources(configuration))
  ) {
    appLogger('No content declaration found: serving the built dictionaries', {
      isVerbose: true,
    });
    return false;
  }

  try {
    await prepareIntlayer(configuration);
    return true;
  } catch (error) {
    if (!isReadOnlyError(error)) throw error;
  }

  if (isServable) {
    appLogger('Read-only file system: serving the built dictionaries', {
      isVerbose: true,
    });
    return false;
  }

  const dictionaryCount = await prepareMemoryOutput(configuration);

  if (dictionaryCount > 0) {
    appLogger(
      'Read-only file system: dictionaries built in memory. Run `intlayer build` before deploying to skip this step at each start',
      { level: 'warn' }
    );
  } else if (!hasDictionariesEntry(configuration)) {
    appLogger(
      'No dictionary to serve: the file system is read-only, and neither built dictionaries nor content declarations were found. Ship the content declarations, or the `.intlayer` directory made by `intlayer build`',
      { level: 'error' }
    );
  }

  return false;
};

/**
 * Returns a promise to await before handling a request while the dictionaries
 * cannot be read yet, `undefined` otherwise. The promise never rejects.
 */
export type WaitForDictionaries = () => Promise<void> | undefined;

/**
 * Prepares the dictionaries for a server integration (Express, Fastify, Hono…)
 * and, in development, keeps them in sync with the content declarations.
 *
 * Replaces wrapping the dev server in `intlayer watch --with`: the watcher runs
 * inside the server, deduplicated through the project's watcher lock, so a
 * server restarted by `tsx watch` / `node --watch` hands it over to its
 * successor, and a remaining `intlayer watch` makes it stand down.
 *
 * The server starts listening without waiting for the build. Its requests do
 * wait when there is nothing to serve meanwhile — no prior `intlayer build`,
 * or one made by another version — through the returned function. Otherwise
 * they are served from the dictionaries on disk.
 *
 * A project still in the v9 format stops the process.
 *
 * On a read-only file system, the dictionaries on disk are served, and built in
 * memory when there are none.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param options - How the integration identifies itself, and whether to watch.
 * @returns The function every request handler calls first.
 *
 * @example
 * ```ts
 * const waitForDictionaries = prepareIntlayerServer(getConfiguration(), {
 *   label: 'express-intlayer',
 * });
 *
 * // In the middleware
 * const pendingDictionaries = waitForDictionaries();
 * if (pendingDictionaries) await pendingDictionaries;
 * ```
 */
export const prepareIntlayerServer = (
  configuration: IntlayerConfig,
  { label, watch }: PrepareIntlayerServerOptions
): WaitForDictionaries => {
  const handleError = (error: unknown): void => {
    // A v9 project must be upgraded: the server would answer without content.
    // Not through the logger of the server, silent or cut short by the exit
    if (isOutdatedProjectError(error)) {
      console.error(error.message);
      process.exit(1);
    }

    getAppLogger(configuration)(
      ['Failed to prepare Intlayer dictionaries:', error],
      { level: 'error' }
    );
  };

  // Read before the preparation starts writing
  const isServable = isOutputServable(configuration);
  const preparation = prepareServerOutput(configuration, isServable);

  // Not part of what requests wait for: the dictionaries are already built
  preparation
    .then(async (isWritten) => {
      if (!isWritten || !configuration.build.watch) return;

      const shouldWatch = watch ?? (await getIsServerDevelopmentOnce());

      if (shouldWatch) startContentWatcher(configuration, { label });
    })
    .catch(handleError);

  let pendingDictionaries: Promise<void> | undefined;

  if (!isServable) {
    const release = (): void => {
      pendingDictionaries = undefined;
    };
    // A failure is logged above, and must not hold the requests back
    pendingDictionaries = preparation.then(release, release);
  }

  return () => pendingDictionaries;
};
