import { readFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import {
  type CompilerMode,
  detectPackageName,
  type ExtractPluginOptions,
  type ExtractResult,
  extractContent,
  getExtractPluginOptions,
  writeExtractedContent,
} from '@intlayer/babel';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  colorizePath,
  getAppLogger,
  x,
} from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { normalizePath } from '@intlayer/config/utils';
import { getUnmergedDictionaries } from '@intlayer/dictionaries-entry/unmerged';
import { buildDictionary } from '@intlayer/engine/build';
import type { CompilerConfig, IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { HmrContext, Plugin, PluginOption } from 'vite';
import { createBatcher } from './createBatcher';
import { createPrimaryInstanceGuard } from './dedupePlugin';

const COMPILER_PLUGIN_NAME = 'vite-intlayer-compiler';

/**
 * Query parameters marking a module that is not the component source itself:
 * Vite asset imports (`?raw`, `?url`, `?worker`…) and Vue / Svelte / Astro
 * sub-blocks, which are compiled from the already transformed parent file.
 */
const NON_SOURCE_QUERY_REGEX =
  /(?:^|&)(?:raw|url|inline|worker|sharedworker|import|direct|vue|svelte|astro)(?:&|=|$)/;

/**
 * Splits a Vite module id into its file path and query. Returns `undefined`
 * for ids that must not be compiled. Other queries (e.g. TanStack Router
 * `?tsr-split=component`) are virtual modules rebuilt from the original
 * source, so they are compiled like the file itself.
 */
export const getCompilableModule = (
  moduleId: string
): { filePath: string; isVirtualModule: boolean } | undefined => {
  const queryIndex = moduleId.indexOf('?');

  if (queryIndex === -1) return { filePath: moduleId, isVirtualModule: false };

  const query = moduleId.slice(queryIndex + 1);

  if (NON_SOURCE_QUERY_REGEX.test(query)) return undefined;

  return { filePath: moduleId.slice(0, queryIndex), isVirtualModule: true };
};

/**
 * Options for initializing the compiler
 */
export type IntlayerCompilerOptions = {
  /**
   * Configuration options for getting the intlayer configuration
   */
  configOptions?: GetConfigurationOptions;

  /**
   * Custom compiler configuration to override defaults
   */
  compilerConfig?: Partial<CompilerConfig>;
};

/**
 * Create an IntlayerCompiler - A Vite-compatible compiler plugin for Intlayer
 *
 * This autonomous compiler handles:
 * - Configuration loading and management
 * - Hot Module Replacement (HMR) for content changes
 * - File transformation with content extraction
 * - Dictionary persistence and building
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import { defineConfig } from 'vite';
 * import { intlayerCompiler } from 'vite-intlayer';
 *
 * export default defineConfig({
 *   plugins: [intlayerCompiler()],
 * });
 * ```
 *
 * @deprecated Since Intlayer v9, the compiler is bundled directly into the `intlayer()` plugin and activates automatically once `compiler.enabled` is set with a `compiler.output` path. Registering `intlayerCompiler()` separately as shown below is now optional. See the [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/releases/v9.md).
 */
export const intlayerCompiler = (
  options?: IntlayerCompilerOptions
): PluginOption => {
  let config: IntlayerConfig;
  let compilerConfig: ExtractPluginOptions;
  let logger: ReturnType<typeof getAppLogger>;
  let projectRoot = '';
  let compilerMode: CompilerMode = 'dev';
  /** POSIX paths of the files to compile. */
  let filesList = new Set<string>();

  // Ensures the compiler runs its side effects only once, even when it is
  // registered both via `intlayer()` (which now bundles it) and a manual
  // `intlayerCompiler()` call.
  const guard = createPrimaryInstanceGuard(COMPILER_PLUGIN_NAME);

  // Track recently processed files to prevent infinite loops
  // Key: file path, Value: timestamp of last processing
  const recentlyProcessedFiles = new Map<string, number>();
  // Debounce window in milliseconds - skip re-processing files within this window
  const DEBOUNCE_MS = 500;

  /**
   * Check if a file was recently processed (within debounce window)
   * and should be skipped to prevent infinite loops
   */
  const wasRecentlyProcessed = (filePath: string): boolean => {
    const lastProcessed = recentlyProcessedFiles.get(filePath);
    if (!lastProcessed) return false;

    const now = Date.now();
    return now - lastProcessed < DEBOUNCE_MS;
  };

  /**
   * Mark a file as recently processed
   */
  const markAsProcessed = (filePath: string): void => {
    recentlyProcessedFiles.set(filePath, Date.now());

    // Clean up old entries to prevent memory leaks
    const now = Date.now();
    for (const [path, timestamp] of recentlyProcessedFiles.entries()) {
      if (now - timestamp > DEBOUNCE_MS * 2) {
        recentlyProcessedFiles.delete(path);
      }
    }
  };

  /**
   * Last persistence task per dictionary key, with the content it persists.
   * A transform extracting the same content (client and SSR environments,
   * code-split virtual modules) reuses the task instead of writing again, and
   * a changed content queues behind the previous write of that key.
   */
  const dictionaryTasks = new Map<
    string,
    { contentHash: string; task: Promise<void> }
  >();

  /**
   * Stable serialization of extracted content, used to detect repeats.
   */
  const hashContent = (content: Record<string, string>): string =>
    JSON.stringify(
      Object.keys(content)
        .sort()
        .map((key) => [key, content[key]])
    );

  /**
   * Unmerged dictionaries loaded once per build. Extraction and the content
   * writer otherwise read every dictionary from disk on each call, which
   * makes a build quadratic in the number of dictionaries. Left unset in dev,
   * where other processes (watcher, `intlayer fill`) rewrite them.
   */
  let unmergedDictionariesCache: Record<string, Dictionary[]> | undefined;

  const getBuildUnmergedDictionaries = ():
    | Record<string, Dictionary[]>
    | undefined => {
    if (compilerMode !== 'build') return undefined;

    unmergedDictionariesCache ??= getUnmergedDictionaries(config) as Record<
      string,
      Dictionary[]
    >;

    return unmergedDictionariesCache;
  };

  /** Re-reads the unmerged entries of the keys a build just rewrote. */
  const refreshUnmergedDictionaries = async (
    dictionaryKeys: Iterable<string>
  ): Promise<void> => {
    if (!unmergedDictionariesCache) return;

    for (const dictionaryKey of dictionaryKeys) {
      try {
        const unmergedJson = await readFile(
          join(config.system.unmergedDictionariesDir, `${dictionaryKey}.json`),
          'utf-8'
        );
        unmergedDictionariesCache[dictionaryKey] = JSON.parse(unmergedJson);
      } catch {
        Reflect.deleteProperty(unmergedDictionariesCache, dictionaryKey);
      }
    }
  };

  /**
   * Builds the written dictionaries in batches: each `buildDictionary` call
   * reads every dictionary from disk, so one call per extraction made the
   * build quadratic. Batches run one at a time, never concurrently.
   */
  const dictionaryBuildBatcher = createBatcher<Dictionary>(
    async (dictionaries) => {
      await buildDictionary(dictionaries, config);
      await refreshUnmergedDictionaries(
        new Set(dictionaries.map((dictionary) => dictionary.key))
      );
    },
    (dictionary) => `${dictionary.key}\0${dictionary.filePath ?? ''}`
  );

  /**
   * Build the list of files to transform based on configuration patterns
   */
  const buildFilesListFn = async (): Promise<void> => {
    // Normalize to POSIX so comparisons match on Windows.
    filesList = new Set((compilerConfig.filesList ?? []).map(normalizePath));
  };

  /**
   * Initialize the compiler with the given mode
   */
  const init = async (mode: CompilerMode): Promise<void> => {
    compilerMode = mode;
    unmergedDictionariesCache = undefined;
    config = getConfiguration(options?.configOptions);

    compilerConfig = getExtractPluginOptions(config, compilerMode);

    logger = getAppLogger(config);

    // Build files list for transformation
    await buildFilesListFn();
  };

  /**
   * Vite hook: configResolved
   * Called when Vite config is resolved
   */
  const configResolved = async (viteConfig: {
    env?: { DEV?: boolean };
    root: string;
    plugins?: readonly { name: string }[];
  }): Promise<void> => {
    // Decide whether this is the primary instance before doing any work.
    guard.resolve({ plugins: viteConfig.plugins ?? [] });
    if (!guard.isPrimary) return;

    const compilerMode: CompilerMode = viteConfig.env?.DEV ? 'dev' : 'build';
    projectRoot = viteConfig.root;

    await init(compilerMode);
  };

  /**
   * Build start hook - no longer needs to prepare dictionaries
   * The compiler is now autonomous and extracts content inline
   */
  const buildStart = async (): Promise<void> => {
    if (!guard.isPrimary) return;

    // Bootstrap dictionaries and types before build starts
    // This ensures existing dictionaries are available for resolution
    try {
      logger('Intlayer compiler initialized', {
        level: 'info',
      });
    } catch (error) {
      logger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Failed to prepare Intlayer: ${error}`,
        {
          level: 'error',
        }
      );
    }
  };

  /**
   * Build end hook - wait for any pending dictionary writes
   */
  const buildEnd = async (): Promise<void> => {
    await Promise.all([...dictionaryTasks.values()].map(({ task }) => task));
  };

  /**
   * Vite hook: handleHotUpdate
   * Handles HMR for content files - invalidates cache and triggers re-transform
   */
  const handleHotUpdate = async ({
    file,
    server,
    modules,
  }: HmrContext): Promise<void> => {
    if (!guard.isPrimary) return undefined;

    // Check if this is a file we should transform (compare as POSIX paths).
    const normalizedFile = normalizePath(file);
    const isTransformableFile = filesList.has(normalizedFile);

    if (isTransformableFile) {
      // Check if this file was recently processed to prevent infinite loops
      // When a component is transformed, it writes a dictionary, which triggers HMR,
      // which would re-transform the component - this debounce prevents that loop
      if (wasRecentlyProcessed(file)) {
        logger(
          `${colorize('Compiler:', ANSIColors.GREY_DARK)} Skipping re-transform of ${colorizePath(relative(projectRoot, file))} (recently processed)`,
          {
            level: 'info',
            isVerbose: true,
          }
        );
        return undefined;
      }

      // Mark file as being processed before transformation
      markAsProcessed(file);

      // Invalidate all affected modules to ensure re-transform
      for (const mod of modules) {
        server.moduleGraph.invalidateModule(mod);
      }

      // Force re-transform by reading and processing the file
      // This ensures content extraction happens on every file change
      try {
        const code = await readFile(file, 'utf-8');

        // Trigger the transform manually to extract content
        await transformHandler(code, file);
      } catch (error) {
        logger(
          `${colorize('Compiler:', ANSIColors.GREY_DARK)} Failed to re-transform ${file}: ${error}`,
          {
            level: 'error',
          }
        );
      }

      // Trigger full reload for content changes
      server.ws.send({ type: 'full-reload' });
    }
  };

  /**
   * Writes the content declaration of one extraction, then builds it with the
   * other dictionaries written meanwhile. Both are skipped when the
   * declaration on disk already holds this content, so a build without source
   * changes does no dictionary work.
   */
  const writeAndBuildDictionary = async (
    result: ExtractResult
  ): Promise<void> => {
    const { dictionaryKey, content, filePath: sourceFilePath } = result;

    try {
      const { dictionaryToBuild, movedDictionaries } =
        await writeExtractedContent(
          content,
          dictionaryKey,
          sourceFilePath!,
          config,
          {
            // Spawning the formatter per file dominates a bulk build
            skipFormat: compilerMode === 'build',
            unmergedDictionaries: getBuildUnmergedDictionaries(),
          }
        );

      if (!dictionaryToBuild) {
        logger(
          `${colorize('Compiler:', ANSIColors.GREY_DARK)} Dictionary ${colorizeKey(dictionaryKey)} is up to date`,
          {
            level: 'info',
            isVerbose: true,
          }
        );
        return;
      }

      await Promise.all(
        [dictionaryToBuild, ...movedDictionaries].map((dictionary) =>
          dictionaryBuildBatcher.add(dictionary)
        )
      );
    } catch (error) {
      logger(
        `${colorize('Compiler:', ANSIColors.GREY_DARK)} Failed to write/build dictionary for ${colorizeKey(dictionaryKey)}: ${error}`,
        {
          level: 'error',
        }
      );
    }
  };

  /**
   * Callback for when content is extracted from a file. Resolves once the
   * dictionary exists on disk, so the generated imports can be resolved.
   */
  const handleExtractedContent = (result: ExtractResult): Promise<void> => {
    const contentHash = hashContent(result.content);
    const previousTask = dictionaryTasks.get(result.dictionaryKey);

    // Same content already persisted (or being persisted): share that task
    if (previousTask?.contentHash === contentHash) {
      return previousTask.task;
    }

    logger(
      `${colorize('Compiler:', ANSIColors.GREY_DARK)} Extracted ${colorizeNumber(Object.keys(result.content).length)} content keys from ${colorizePath(relative(projectRoot, result.filePath))}`,
      {
        level: 'info',
      }
    );

    // Writes of one key stay ordered; other keys proceed concurrently
    const task = (previousTask?.task ?? Promise.resolve()).then(() =>
      writeAndBuildDictionary(result)
    );

    dictionaryTasks.set(result.dictionaryKey, { contentHash, task });

    return task;
  };

  /**
   * Transform a file using the appropriate extraction plugin based on file type.
   * Delegates to `extractContent` from `@intlayer/babel` which handles
   * JS/TS/JSX/TSX/Vue/Svelte/Astro extraction and transformation.
   */
  const transformHandler = async (code: string, id: string) => {
    // Skip duplicate instances so dictionaries are not written twice.
    if (!guard.isPrimary) {
      return undefined;
    }

    // Only transform if compiler is enabled
    if (!compilerConfig.enabled) {
      return undefined;
    }

    const compilableModule = getCompilableModule(id);

    if (!compilableModule) {
      return undefined;
    }

    // Query-free path, so the dictionary key and `componentFilePath` match
    // the ones of the plain file.
    const filename = compilableModule.filePath;

    // Compare as POSIX paths; filename stays raw for extraction below.
    if (!filesList.has(normalizePath(filename))) {
      return undefined;
    }

    logger(
      `${colorize('Compiler:', ANSIColors.GREY_DARK)} Transforming ${colorizePath(relative(projectRoot, filename))}`,
      {
        level: 'info',
        isVerbose: true,
      }
    );

    try {
      const packageName = detectPackageName(dirname(filename));

      const result = await extractContent(filename, packageName, {
        configuration: config,
        code,
        unmergedDictionaries: getBuildUnmergedDictionaries(),
        // Keep the transformation in memory unless `saveComponents` is enabled.
        // A virtual module holds only part of the file, never write it back.
        declarationOnly:
          compilableModule.isVirtualModule || !config.compiler.saveComponents,
        // Reuse the extraction of an unchanged module (`compiler.cache`)
        cache: true,
        // Awaiting it keeps the module until its dictionary exists on disk.
        onExtract: async ({ key, content }) => {
          await handleExtractedContent({
            dictionaryKey: key,
            content,
            filePath: filename,
            locale: config.internationalization.defaultLocale,
          });
        },
      });

      if (result?.transformedCode) {
        return {
          code: result.transformedCode,
          // Without a map, Rolldown reports SOURCEMAP_BROKEN for every module
          map: result.createSourceMap?.() ?? undefined,
        };
      }
    } catch (error) {
      logger(
        [
          `Failed to transform ${colorizePath(relative(projectRoot, filename))}:`,
          error,
        ],
        {
          level: 'error',
        }
      );
    }

    return undefined;
  };

  const plugin: Plugin = {
    name: COMPILER_PLUGIN_NAME,
    enforce: 'pre',
    configResolved,
    buildStart,
    buildEnd,
    handleHotUpdate,
    transform: transformHandler,
    apply: (_viteConfig, env) => {
      // Initialize config if not already done
      if (!config) {
        config = getConfiguration(options?.configOptions);
      }
      if (!logger) {
        logger = getAppLogger(config);
      }

      if (!config.compiler.output) {
        logger(
          `${x} No output configuration found. Add a ${colorize('compiler.output', ANSIColors.BLUE)} in your configuration.`,
          {
            level: 'error',
          }
        );

        return false;
      }

      if (!compilerConfig) {
        compilerConfig = getExtractPluginOptions(config, env.command);
      }

      return compilerConfig.enabled;
    },
  };

  // Register the plugin object so the dedupe guard can identify the primary
  // instance by reference during `configResolved`.
  guard.setPlugin(plugin);

  return plugin;
};
