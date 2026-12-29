import { existsSync, watch as fsWatch, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename, dirname, extname, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import * as ANSIColor from '@intlayer/config/colors';
import { transpileTSToCJS } from '@intlayer/config/file';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
  getConfigurationAndFilePath,
} from '@intlayer/config/node';
import {
  clearAllCache,
  clearDiskCacheMemory,
  clearModuleCache,
  DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
  DATABASE_TABLES_ENTRY_FILE_NAME,
  normalizePath,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  getClosestExistingDirectory,
  getContentFileMatcher,
} from './contentFiles';
import { writeFlags } from './createDictionaryEntryPoint/writeFlags';
import {
  getDatabaseFunctionSources,
  isDatabaseFunctionFile,
} from './databaseFunctions/databaseFunctionFiles';
import { updateDatabaseFunctions } from './databaseFunctions/updateDatabaseFunctions';
import { handleContentDeclarationFilesChange } from './handleContentDeclarationFileChange';
import { prepareIntlayer } from './prepareIntlayer';
import {
  formatPath,
  getFormatFromExtension,
  parseContentDeclarationFileName,
} from './utils';
import { createBatchDebounce } from './utils/createBatchDebounce';
import { createFlagValuesFileHandler } from './utils/createFlagValuesFileHandler';
import {
  expandChangedDirectories,
  isDirectory,
} from './utils/expandChangedDirectories';
import { getWatchConfigurationOptions } from './utils/getWatchConfigurationOptions';
import { removeCoveredDirectories } from './utils/removeCoveredDirectories';

// Array-based sequential task queue — no Promise chain accumulation, no race conditions
const taskQueue: (() => Promise<void>)[] = [];
let isProcessing = false;

const processQueue = async () => {
  if (isProcessing) return;
  isProcessing = true;
  while (taskQueue.length > 0) {
    const task = taskQueue.shift()!;
    try {
      await task();
    } catch (error) {
      console.error(error);
    }
  }
  isProcessing = false;
};

const processEvent = (task: () => Promise<void>) => {
  taskQueue.push(task);
  processQueue();
};

type WatchOptions = {
  configuration?: IntlayerConfig;
  configOptions?: GetConfigurationOptions;
  skipPrepare?: boolean;
  persistent?: boolean;
};

/**
 * Quiet time after the last event of a batch, so files are read once written.
 * Also groups the deletion and the creation a file move is made of.
 */
const STABILITY_THRESHOLD = 1000;

/**
 * Writes the template of an empty `.content` file just created, whose name
 * gives the key and the locale.
 */
const writeEmptyDeclaration = async (
  filePath: string,
  configuration: IntlayerConfig
): Promise<void> => {
  const { key, locale } = parseContentDeclarationFileName(
    filePath,
    configuration
  );

  // A markdown declaration carries a single locale body, so it must always
  // state which locale it holds.
  const isMarkdown = getFormatFromExtension(extname(filePath)) === 'md';
  const declaredLocale =
    locale ??
    (isMarkdown ? configuration.internationalization.defaultLocale : undefined);

  // Lazy: pulls recast/ast-types, only needed for new empty files
  const { writeContentDeclaration } = await import('./writeContentDeclaration');

  await writeContentDeclaration(
    {
      key,
      ...(declaredLocale && { locale: declaredLocale }),
      content: {},
      filePath,
    },
    configuration
  );
};

// Initialize @parcel/watcher (non-persistent until subscribed)
export const watch = async (options?: WatchOptions) => {
  const { subscribe } = await import('@parcel/watcher');

  const configurationOptions = getWatchConfigurationOptions(
    options?.configuration,
    options?.configOptions
  );
  const configResult = getConfigurationAndFilePath(configurationOptions);
  const configurationFilePath = configResult.configurationFilePath;
  let configuration: IntlayerConfig =
    options?.configuration ?? configResult.configuration;
  const appLogger = getAppLogger(configuration);

  const { watch: isWatchMode } = configuration.build;

  if (!isWatchMode) return;

  appLogger('Watching Intlayer content declarations');

  if (configuration.build.optimize === true) {
    appLogger(
      [
        `Build optimization is forced to ${colorize('true', ANSIColor.GREY)}, but watching is enabled too.`,
        'It may lead to dev mode performance degradation as well as import errors.',
        'Its recommended to keep the',
        colorize('`build.optimized`', ANSIColor.BLUE),
        'option',
        colorize('undefined', ANSIColor.GREY),
        'to get the best dev mode experience',
      ],
      {
        level: 'warn',
      }
    );
  }

  // Content described by the rules, updated with the configuration
  let contentFileMatcher = await getContentFileMatcher(configuration);

  // Where the `query` / `mutation` files are, updated with the configuration
  let databaseFunctionSources = getDatabaseFunctionSources(configuration);

  // The configuration file and its presets: a change to any reloads the configuration
  const normalizedConfigPaths = new Set(
    [configurationFilePath, ...configResult.presetFilePaths]
      .filter((filePath): filePath is string => Boolean(filePath))
      .map(normalizePath)
  );

  const { mainDir, baseDir, dir } = configuration.system;
  const normalizedMainDir = normalizePath(mainDir);
  const normalizedIntlayerDir = normalizePath(dir);

  const subscriptions: { unsubscribe: () => Promise<void> }[] = [];

  /** Set once unsubscribed: the batches still pending are dropped. */
  let isClosed = false;
  subscriptions.push({
    unsubscribe: async () => {
      isClosed = true;
    },
  });

  /** Files created since the last batch, which get a template when empty. */
  const createdPaths = new Set<string>();
  /** Directories created or removed since the last batch. */
  const changedDirectories = new Set<string>();

  const scheduleContentChange = createBatchDebounce<string>((changedPaths) => {
    if (isClosed) return;

    const newPaths = [...createdPaths];
    const directoryPaths = new Set(changedDirectories);
    createdPaths.clear();
    changedDirectories.clear();

    processEvent(async () => {
      const filePaths = await expandChangedDirectories(
        changedPaths,
        directoryPaths,
        configuration
      );

      if (filePaths.length === 0) return;

      for (const filePath of newPaths) {
        // An empty message file has no message yet
        const isEmptyDeclaration =
          statSync(filePath, { throwIfNoEntry: false })?.size === 0 &&
          contentFileMatcher.getFileType(normalizePath(filePath)) ===
            'declaration';

        if (isEmptyDeclaration) {
          await writeEmptyDeclaration(filePath, configuration);
        }
      }

      for (const filePath of filePaths) {
        // Clear module cache for the changed file to avoid stale require() results
        if (existsSync(filePath)) clearModuleCache(filePath);
      }
      // Evict in-memory caches so loadContentDeclaration picks up fresh content
      clearAllCache();
      clearDiskCacheMemory();
      await handleContentDeclarationFilesChange(filePaths, configuration);
    });
  }, STABILITY_THRESHOLD);

  const scheduleDatabaseFunctionsChange = createBatchDebounce<string>(() => {
    if (isClosed) return;

    processEvent(async () => {
      try {
        await updateDatabaseFunctions(configuration);
      } catch (error) {
        appLogger(error instanceof Error ? error.message : String(error), {
          level: 'error',
        });
      }
    });
  }, STABILITY_THRESHOLD);

  const scheduleConfigurationChange = createBatchDebounce<string>(
    (filePaths) => {
      if (isClosed) return;

      processEvent(async () => {
        appLogger('Configuration file changed, repreparing Intlayer');

        for (const filePath of filePaths) clearModuleCache(filePath);
        clearAllCache();

        // The edited file wins over the configuration given at start
        configuration =
          getConfigurationAndFilePath(configurationOptions).configuration;

        await prepareIntlayer(configuration, { clean: false });

        contentFileMatcher = await getContentFileMatcher(configuration);
        databaseFunctionSources = getDatabaseFunctionSources(configuration);
        await watchContentDirectories();
      });
    },
    STABILITY_THRESHOLD
  );

  // ── mainDir watcher (depth 0) ──────────────────────────────────────────────
  // Detects broken or missing entry-point files inside .intlayer/main
  if (existsSync(mainDir)) {
    const mainDirSub = await subscribe(normalizedMainDir, (err, events) => {
      if (err || isProcessing) return;

      for (const event of events) {
        const eventPath = normalizePath(event.path);
        // depth-0 filter: only files directly inside mainDir
        const rel = eventPath.slice(normalizedMainDir.length + 1);
        if (!rel || rel.includes('/')) continue;
        // Temp files written by the bundler (write-then-rename) are build-internal;
        // their deletion must not trigger a clean rebuild.
        if (rel.endsWith('.tmp')) continue;

        // Imports the code of the application, which only its bundler resolves
        const isDatabaseEntry = [
          DATABASE_FUNCTIONS_ENTRY_FILE_NAME,
          DATABASE_TABLES_ENTRY_FILE_NAME,
        ].some((fileName) => rel.startsWith(`${fileName}.`));

        if (event.type === 'update') {
          if (isDatabaseEntry) continue;

          processEvent(async () => {
            try {
              // Validate that the regenerated entry point — and the relative
              // dictionary graph it imports — still resolves, by bundling it
              // in-memory with esbuild (via the shared, freshness-checked
              // transpile cache). This replaces a cache-busting dynamic
              // `import()`, which leaked a permanent record into Node's ESM
              // registry on every rebuild since that registry is never evicted.
              const entryCode = await readFile(event.path, 'utf-8');
              await transpileTSToCJS(entryCode, event.path);
            } catch {
              appLogger(
                `Entry point ${basename(event.path)} failed to load, running clean rebuild...`,
                { level: 'warn' }
              );
              await prepareIntlayer(configuration, {
                clean: true,
                forceRun: true,
              });
            }
          });
        } else if (event.type === 'delete') {
          processEvent(async () => {
            appLogger(
              [
                'Entry point',
                formatPath(basename(event.path)),
                'was removed, running clean rebuild...',
              ],
              { level: 'warn' }
            );
            await prepareIntlayer(configuration, {
              clean: true,
              forceRun: true,
            });
          });
        }
      }
    });
    subscriptions.push(mainDirSub);
  }

  // ── flagsDir watcher ───────────────────────────────────────────────────────
  // `flags.json` edited by hand: rewrites the entry holding the values, which
  // the bundler reloads (the values are written in the entry, not imported).
  // An unchanged result writes nothing, so the rewrite cannot loop.
  const { flagsDir } = configuration.system;
  if (flagsDir && existsSync(flagsDir)) {
    const flagValuesFileHandler = createFlagValuesFileHandler(() =>
      processEvent(async () => {
        await writeFlags(configuration);
      })
    );
    const flagsDirSub = await subscribe(
      flagsDir,
      flagValuesFileHandler.handleEvents
    );
    subscriptions.push({
      unsubscribe: async () => {
        flagValuesFileHandler.cancel();
        await flagsDirSub.unsubscribe();
      },
    });
  }

  // ── baseDir watcher (depth 0) — detect .intlayer directory removal ─────────
  // Native fs.watch is non-recursive and ideal for single-directory depth-0 detection.
  const intlayerDirName = basename(normalizedIntlayerDir);
  const fsDirWatcher = fsWatch(
    baseDir,
    { persistent: isWatchMode },
    (eventType, filename) => {
      if (isProcessing || !filename) return;
      if (filename !== intlayerDirName) return;

      const fullPath = normalizePath(resolve(baseDir, filename));
      if (fullPath !== normalizedIntlayerDir) return;

      if (eventType === 'rename' && !existsSync(normalizedIntlayerDir)) {
        appLogger([
          formatPath('.intlayer'),
          'directory removed, running clean rebuild...',
        ]);
        processEvent(() =>
          prepareIntlayer(configuration, { clean: true, forceRun: true })
        );
      }
    }
  );
  subscriptions.push({
    unsubscribe: async () => {
      fsDirWatcher.close();
    },
  });

  // ── main content watcher ───────────────────────────────────────────────────
  const contentHandler = (
    err: Error | null,
    events: Array<{ type: string; path: string }>
  ) => {
    if (err) {
      appLogger(`Watcher error: ${err}`, { level: 'error' });
      appLogger('Restarting watcher');
      processEvent(async () => {
        await prepareIntlayer(configuration);
      });
      return;
    }

    for (const event of events) {
      const filePath = event.path;
      const path = normalizePath(filePath);

      if (normalizedConfigPaths.has(path)) {
        // An editor saving atomically reports the file as created. A deletion
        // is one step of such a save, or leaves nothing to load.
        if (event.type !== 'delete') scheduleConfigurationChange(filePath);
        continue;
      }

      const isOwnFile = path.startsWith(`${normalizedIntlayerDir}/`);

      if (isOwnFile || path === normalizedIntlayerDir) continue;

      if (
        isDatabaseFunctionFile(path, databaseFunctionSources, configuration)
      ) {
        scheduleDatabaseFunctionsChange(filePath);
        continue;
      }

      if (contentFileMatcher.getFileType(path)) {
        if (event.type === 'create') createdPaths.add(filePath);
      } else if (
        // Nothing tells what a removed path was: a name without extension is
        // taken for a directory
        event.type === 'delete' ? !extname(path) : isDirectory(filePath)
      ) {
        changedDirectories.add(filePath);

        // It may hold functions, or have held some
        if (databaseFunctionSources.length > 0) {
          scheduleDatabaseFunctionsChange(filePath);
        }
      } else {
        continue;
      }

      scheduleContentChange(filePath);
    }
  };

  const contentSubscriptions = new Map<
    string,
    { unsubscribe: () => Promise<void> }
  >();

  let watchedIgnore = contentFileMatcher.ignore;

  /** Follows the directories of the rules, and of the configuration files. */
  const watchContentDirectories = async () => {
    const { directories: contentDirectories, ignore } = contentFileMatcher;
    const directories = new Set(
      removeCoveredDirectories(
        [
          ...contentDirectories,
          ...databaseFunctionSources.map(({ directory }) =>
            normalizePath(getClosestExistingDirectory(directory))
          ),
          ...[...normalizedConfigPaths].map((configPath) =>
            normalizePath(dirname(configPath))
          ),
        ],
        ignore
      )
    );
    const isIgnoreChanged = !isDeepStrictEqual(ignore, watchedIgnore);
    watchedIgnore = ignore;

    for (const [directory, subscription] of contentSubscriptions) {
      if (directories.has(directory) && !isIgnoreChanged) continue;

      contentSubscriptions.delete(directory);
      await subscription.unsubscribe();
    }

    for (const directory of directories) {
      if (contentSubscriptions.has(directory)) continue;

      contentSubscriptions.set(
        directory,
        await subscribe(directory, contentHandler, {
          // Relative to the watched directory, as the matcher of the events
          ignore,
        })
      );
    }
  };

  await watchContentDirectories();

  subscriptions.push({
    unsubscribe: async () => {
      await Promise.all(
        [...contentSubscriptions.values()].map(({ unsubscribe }) =>
          unsubscribe()
        )
      );
      contentSubscriptions.clear();
    },
  });

  return subscriptions;
};

export const buildAndWatchIntlayer = async (options?: WatchOptions) => {
  const { skipPrepare, ...rest } = options ?? {};
  const configuration =
    options?.configuration ?? getConfiguration(options?.configOptions);

  if (!skipPrepare) {
    await prepareIntlayer(configuration, {
      forceRun: true,
      failOnSchemaError: !options?.persistent,
    });
  }

  // Only enter watch mode when the caller explicitly opts in via `persistent`.
  // `configuration.build.watch` is the dev-mode signal consumed by bundler
  // plugins (e.g. vite-intlayer's `configureServer`); it must not coerce
  // `intlayer build` (which passes `persistent: false`) into a persistent
  // watcher, since that prevents the build command from ever exiting.
  if (options?.persistent) {
    await watch({ ...rest, configuration });
  }
};
