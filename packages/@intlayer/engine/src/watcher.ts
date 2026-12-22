import { existsSync, watch as fsWatch } from 'node:fs';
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
  normalizePath,
} from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getContentFileMatcher } from './contentFiles';
import { writeFlags } from './createDictionaryEntryPoint/writeFlags';
import { handleAdditionalContentDeclarationFile } from './handleAdditionalContentDeclarationFile';
import { handleContentDeclarationFilesChange } from './handleContentDeclarationFileChange';
import { handleContentDeclarationFileMoved } from './handleContentDeclarationFileMoved';
import { handleUnlinkedContentDeclarationFile } from './handleUnlinkedContentDeclarationFile';
import { prepareIntlayer } from './prepareIntlayer';
import {
  formatPath,
  getFormatFromExtension,
  parseContentDeclarationFileName,
} from './utils';
import { createBatchDebounce } from './utils/createBatchDebounce';
import { createFlagValuesFileHandler } from './utils/createFlagValuesFileHandler';
import { getWatchConfigurationOptions } from './utils/getWatchConfigurationOptions';
import { removeCoveredDirectories } from './utils/removeCoveredDirectories';

// Map to track files that were recently unlinked: oldPath -> { timer, timestamp }
const pendingUnlinks = new Map<
  string,
  { timer: NodeJS.Timeout; oldPath: string }
>();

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

// awaitWriteFinish equivalent: debounce per path until the file is stable
const STABILITY_THRESHOLD = 1000;

const createStabilityDebounce = () => {
  const pending = new Map<string, NodeJS.Timeout>();
  return (path: string, handler: () => void) => {
    const existing = pending.get(path);
    if (existing) clearTimeout(existing);
    pending.set(
      path,
      setTimeout(() => {
        pending.delete(path);
        handler();
      }, STABILITY_THRESHOLD)
    );
  };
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

  const scheduleStable = createStabilityDebounce();

  const scheduleContentChange = createBatchDebounce<string>(
    (filePaths) =>
      processEvent(async () => {
        for (const filePath of filePaths) {
          // Clear module cache for the changed file to avoid stale require() results
          clearModuleCache(filePath);
        }
        // Evict in-memory caches so loadContentDeclaration picks up fresh content
        clearAllCache();
        clearDiskCacheMemory();
        await handleContentDeclarationFilesChange(filePaths, configuration);
      }),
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

        if (event.type === 'update') {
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

      const isConfigFile = normalizedConfigPaths.has(path);

      if (!isConfigFile) {
        const isOwnFile = path.startsWith(`${normalizedIntlayerDir}/`);

        if (isOwnFile || !contentFileMatcher.getFileType(path)) continue;
      }

      if (event.type === 'create') {
        const fileName = basename(filePath);

        // Move detection must happen synchronously before any debounce
        let isMove = false;
        let matchedOldPath: string | undefined;

        for (const [oldPath] of pendingUnlinks) {
          if (basename(oldPath) === fileName) {
            matchedOldPath = oldPath;
            break;
          }
        }

        if (!matchedOldPath && pendingUnlinks.size === 1) {
          matchedOldPath = pendingUnlinks.keys().next().value;
        }

        if (matchedOldPath) {
          const pending = pendingUnlinks.get(matchedOldPath);
          if (pending) {
            clearTimeout(pending.timer);
            pendingUnlinks.delete(matchedOldPath);
          }
          isMove = true;
          appLogger(`File moved from ${matchedOldPath} to ${filePath}`);
        }

        if (isMove && matchedOldPath) {
          processEvent(async () => {
            await handleContentDeclarationFileMoved(
              matchedOldPath!,
              filePath,
              configuration
            );
          });
        } else {
          // Debounce: wait for write to finish before reading the file
          scheduleStable(path, () => {
            processEvent(async () => {
              const fileContent = await readFile(filePath, 'utf-8');
              // An empty message file has no message yet
              const isEmpty =
                fileContent === '' &&
                contentFileMatcher.getFileType(path) === 'declaration';

              if (isEmpty) {
                const { key, locale } = parseContentDeclarationFileName(
                  filePath,
                  configuration
                );

                // A markdown declaration carries a single locale body, so it
                // must always state which locale it holds.
                const isMarkdown =
                  getFormatFromExtension(extname(filePath)) === 'md';
                const declaredLocale =
                  locale ??
                  (isMarkdown
                    ? configuration.internationalization.defaultLocale
                    : undefined);

                // Lazy: pulls recast/ast-types, only needed for new empty files
                const { writeContentDeclaration } =
                  await import('./writeContentDeclaration');

                await writeContentDeclaration(
                  {
                    key,
                    ...(declaredLocale && { locale: declaredLocale }),
                    content: {},
                    filePath,
                  },
                  configuration
                );
              }

              await handleAdditionalContentDeclarationFile(
                filePath,
                configuration
              );
            });
          });
        }
      } else if (event.type === 'update') {
        if (!isConfigFile) {
          scheduleContentChange(filePath);
          continue;
        }

        scheduleStable(path, () => {
          processEvent(async () => {
            appLogger('Configuration file changed, repreparing Intlayer');

            clearModuleCache(filePath);
            clearAllCache();

            // The edited file wins over the configuration given at start
            configuration =
              getConfigurationAndFilePath(configurationOptions).configuration;

            await prepareIntlayer(configuration, { clean: false });

            contentFileMatcher = await getContentFileMatcher(configuration);
            await watchContentDirectories();
          });
        });
      } else if (event.type === 'delete') {
        clearTimeout(pendingUnlinks.get(filePath)?.timer);

        // Delay unlink processing to see if an 'add' event occurs (indicating a move)
        const timer = setTimeout(async () => {
          // If timer fires, the file was genuinely removed
          pendingUnlinks.delete(filePath);
          processEvent(async () =>
            handleUnlinkedContentDeclarationFile(filePath, configuration)
          );
        }, 200); // 200ms window to catch the 'create' event

        pendingUnlinks.set(filePath, { timer, oldPath: filePath });
      }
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
