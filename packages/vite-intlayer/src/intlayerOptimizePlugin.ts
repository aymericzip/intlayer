import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  analyzeFieldUsageInFile,
  buildUsageCheckRegex,
  type CallerDescriptor,
  getCollectionDictionaryKeys,
  getDictionaryFieldNames,
  keepUnparsableSourceDictionaries,
  logUntrackedBindings,
  optimizeSourceFile,
  type PruneContext,
  preserveCollectionListReads,
  preserveFallbackNamespaceFields,
  preserveNestedDictionaryFields,
  recordFieldUsage,
  resolveDictionaryRegistryKeys,
  SOURCE_FILE_REGEX,
} from '@intlayer/babel';
import { requiresDictionaryRegistry } from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { IMPORT_MODE } from '@intlayer/config/defaultValues';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import { normalizePath, parallelize } from '@intlayer/config/utils';
import {
  getNestedDictionaryGraph,
  getNestedDictionaryReferences,
} from '@intlayer/core/dictionaryManipulator';
import {
  buildComponentFilesList,
  formatPath,
  runOnce,
} from '@intlayer/engine/utils';
import { getDictionaries } from '@intlayer/entry';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, ImportMode } from '@intlayer/types/dictionary';
import type { PluginOption } from 'vite';
import {
  getImportModeByDictionaryKey,
  isFieldRenameEnabled,
  isOptimizedBuild,
} from './buildOptimization';
import { toPosixModuleId } from './dictionaryChunks';
import { frameworkUsageExtractors } from './frameworkFieldUsage';
import {
  collectQuotedLiterals,
  isCompilerExtractingInMemory,
  mergeDeclarationsByKey,
  readCatalogComponentOwners,
  readCompilerDeclarations,
  registerCompilerDictionaryOwners,
  resolveFieldRenameMap,
} from './intlayerCompiledUsagePlugin';
import {
  getAwaitedVueDictionaryKeys,
  intlayerVueAsyncPlugin,
} from './intlayerVueAsyncPlugin';
import { SOURCE_MODULE_PATTERN } from './moduleFilters';

/** Build data the optimize plugins derive from the merged dictionaries. */
type DictionaryBuildData = {
  dictionaries: Dictionary[];
  importModeByDictionaryKey: Record<string, ImportMode>;
  nestedDictionaryReferences: ReturnType<typeof getNestedDictionaryReferences>;
  nestingDictionaryKeys: string[];
};

// Plugin

/**
 * Returns the Vite plugins responsible for the build optimisation step.
 *
 * Contains three internal plugins:
 *
 * 1. Vue async plugin – handles Vue SFC async script blocks.
 * 2. Usage analyser (`vite-intlayer-usage-analyzer`) – pre-scans every
 *    component source file during `buildStart` to build the field-usage map
 *    in `pruneContext`. This runs before any `transform` calls so the
 *    downstream prune plugin always has complete data.
 * 3. Babel transform (`vite-intlayer-babel-transform`) – rewrites
 *    `useIntlayer('key')` / `getIntlayer('key')` calls into
 *    `useDictionary(_hash)` / `getDictionary(_hash)` and injects the
 *    corresponding JSON (or dynamic `.mjs`) imports. Also applies field-name
 *    renaming when `build.minify` is enabled.
 *
 * @param intlayerConfig - Resolved intlayer configuration.
 * @param pruneContext   - Shared mutable state written here and read by the
 *                         prune and minify plugins. Pass `null` to skip
 *                         analysis (e.g. when both `purge` and `minify` are
 *                         disabled).
 */
export const intlayerOptimize = async (
  intlayerConfig: IntlayerConfig,
  pruneContext: PruneContext | null,
  compatCallers?: CallerDescriptor[]
): Promise<PluginOption[]> => {
  try {
    const logger = getAppLogger(intlayerConfig);

    const { optimize, purge, minify } = intlayerConfig.build;

    const importMode = intlayerConfig.dictionary?.importMode;
    // Mirrors the condition under which `intlayerVueAsyncPlugin` awaits calls
    const isVueAwaitInjected =
      importMode === 'dynamic' || importMode === 'fetch';

    const {
      dictionariesDir,
      dynamicDictionariesDir,
      unmergedDictionariesDir,
      fetchDictionariesDir,
      mainDir,
      baseDir,
      cacheDir,
    } = intlayerConfig.system;

    const dictionariesEntryPath = normalizePath(
      join(mainDir, 'dictionaries.mjs')
    );
    const unmergedDictionariesEntryPath = normalizePath(
      join(mainDir, 'unmerged_dictionaries.mjs')
    );
    const dynamicDictionariesEntryPath = normalizePath(
      join(mainDir, 'dynamic_dictionaries.mjs')
    );

    const fetchDictionariesEntryPath = join(mainDir, 'fetch_dictionaries.mjs');

    let componentFilesList: string[] | undefined;

    /** Scanned on first use: the dev server and `preview` never read it. */
    const getComponentFilesList = (): string[] => {
      componentFilesList ??=
        buildComponentFilesList(intlayerConfig).map(normalizePath);

      return componentFilesList;
    };

    let transformableFiles:
      | { list: string[]; paths: ReadonlySet<string> }
      | undefined;

    /** Files the transform may rewrite, as `optimizeSourceFile` reads them. */
    const getTransformableFiles = () => {
      if (!transformableFiles) {
        const list = [...getComponentFilesList(), dictionariesEntryPath];
        transformableFiles = { list, paths: new Set(list) };
      }

      return transformableFiles;
    };

    let dictionaryBuildData: DictionaryBuildData | undefined;

    /**
     * Built on first use: `prepareIntlayer` writes the dictionaries in the
     * `config` hook, after this plugin is created. Read earlier, a dictionary
     * new to this build would be missing, and its `importMode` with it.
     */
    const getDictionaryBuildData = (): DictionaryBuildData => {
      if (dictionaryBuildData) return dictionaryBuildData;

      const dictionaries = Object.values(
        getDictionaries(intlayerConfig)
      ) as Dictionary[];

      dictionaryBuildData = {
        dictionaries,
        importModeByDictionaryKey: getImportModeByDictionaryKey(
          dictionaries,
          intlayerConfig
        ),
        // Dictionaries pulled in by `nest()`: resolved at runtime by
        // `getNesting` through the dictionary registry, never by a
        // `useIntlayer` call site.
        nestedDictionaryReferences: getNestedDictionaryReferences(dictionaries),
        // Dictionaries holding `nest()` references: their static import is
        // re-pointed at the companion module carrying the nest targets.
        nestingDictionaryKeys: [
          ...getNestedDictionaryGraph(dictionaries).keys(),
        ],
      };

      return dictionaryBuildData;
    };

    const shouldRenameFields = isFieldRenameEnabled(intlayerConfig);

    // Compat callers the optimize pass cannot bind (`$_('home.title')`, a
    // bare `useI18n()`) still read the runtime registry: emptying it would
    // leave those call sites with no dictionary at all.
    const keepsDictionaryRegistry = requiresDictionaryRegistry(
      compatCallers ?? []
    );

    const compatCallerNames = (compatCallers ?? []).map(
      (caller) => caller.callerName
    );
    // Matches the native calls plus the compat ones (`useTranslation`, …), so
    // compat-only files are optimized too.
    const usageCheckRegex = buildUsageCheckRegex(compatCallerNames);

    /** Environments the current analysis serves, by name. */
    let currentAnalysis:
      | { environmentNames: Set<string>; completion: Promise<void> }
      | undefined;

    /** Set once `buildStart` analysed every source file. */
    let isRegistryUsageAnalyzed = false;
    let registryDictionaryKeys: string[] | undefined;

    /**
     * Dictionaries the kept registry holds: those the compat calls left to it
     * name. `undefined` (whole registry) without a complete analysis.
     */
    const getRegistryDictionaryKeys = (): string[] | undefined => {
      if (!keepsDictionaryRegistry || !pruneContext) return undefined;
      if (!isRegistryUsageAnalyzed || pruneContext.hasUnparsableSourceFiles) {
        return undefined;
      }

      registryDictionaryKeys ??= resolveDictionaryRegistryKeys({
        compatCallers: compatCallers ?? [],
        registryUsage: pruneContext.dictionaryRegistryUsage,
        dictionaries: getDictionaryBuildData().dictionaries,
        dictionaryModeMap: getDictionaryBuildData().importModeByDictionaryKey,
      });

      return registryDictionaryKeys;
    };

    let partiallyMinifiedDictionariesCount = 0;

    /** Dictionaries already reported by `warnSynchronousRead`. */
    const synchronouslyReadDictionaryKeys = new Set<string>();

    /** Warns once per dictionary that its `importMode` has no effect. */
    const warnSynchronousRead = (
      dictionaryKey: string,
      sourceFilePath: string
    ): void => {
      if (synchronouslyReadDictionaryKeys.has(dictionaryKey)) return;
      synchronouslyReadDictionaryKeys.add(dictionaryKey);

      logger(
        [
          'Dictionary',
          colorizeKey(dictionaryKey),
          'is bundled in every locale: it is read by a synchronous',
          colorize('getIntlayer', ANSIColors.BLUE),
          'in',
          `${formatPath(sourceFilePath)}.`,
          'Use',
          colorize(`await getIntlayer('${dictionaryKey}')`, ANSIColors.BLUE),
          'to load the requested locale only.',
        ],
        { level: 'warn' }
      );
    };

    /**
     * Records in `pruneContext` the fields every source file reads, then the
     * short names the minified dictionaries get.
     */
    const analyzeSources = async (
      pruneContext: PruneContext
    ): Promise<void> => {
      const isTrackingCompilerDictionaries =
        isCompilerExtractingInMemory(intlayerConfig);

      /** Quoted literals of each source calling a reader, by path. */
      const quotedLiteralsBySource = new Map<string, Set<string>>();

      // Phase 1: Babel-based field-usage analysis for all component files
      await Promise.all(
        getComponentFilesList().map(async (sourceFilePath) => {
          if (!SOURCE_FILE_REGEX.test(sourceFilePath)) return;

          let sourceCode: string;
          try {
            sourceCode = await readFile(sourceFilePath, 'utf-8');
          } catch {
            return; // unreadable file – skip silently
          }

          if (!usageCheckRegex.test(sourceCode)) return;

          if (isTrackingCompilerDictionaries) {
            quotedLiteralsBySource.set(
              sourceFilePath,
              collectQuotedLiterals(sourceCode)
            );
          }

          // For Vue/Svelte SFCs, the usage analyzer expects the raw script
          // content. `analyzeFieldUsageInFile` handles block extraction
          // internally via `extractScriptBlocks`.
          if (isVueAwaitInjected && sourceFilePath.endsWith('.vue')) {
            for (const dictionaryKey of getAwaitedVueDictionaryKeys(
              sourceCode
            )) {
              pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
            }
          }

          try {
            await analyzeFieldUsageInFile(
              sourceFilePath,
              sourceCode,
              pruneContext,
              compatCallers
            );
          } catch (parseError) {
            keepUnparsableSourceDictionaries(pruneContext, sourceCode);
            logger(
              [
                `Could not parse`,
                formatPath(sourceFilePath),
                `for field-usage analysis.`,
                'The dictionaries it names will not be pruned.',
                parseError instanceof Error
                  ? `(${parseError.message})`
                  : String(parseError),
              ],
              { level: 'warn' }
            );
          }
        })
      );

      isRegistryUsageAnalyzed = true;

      // Phase 2: Framework-specific analysis for Vue / Svelte / Astro SFC
      // bindings that Babel scope analysis cannot resolve:
      //   Vue    → `.value` ref-accessor indirection
      //   Svelte → `$` reactive store prefix
      //   Astro  → frontmatter variables referenced in the HTML template
      if (pruneContext.pendingFrameworkAnalysis.size > 0) {
        const { pendingFrameworkAnalysis } = pruneContext;

        /** Merge framework-extracted field usage into pruneContext. */
        const mergeFrameworkResult = (
          dictionaryKey: string,
          fields: ReadonlySet<string> | undefined
        ): void => {
          if (fields && fields.size > 0) {
            // The Babel rename plugin cannot update source-code property
            // accesses for SFC indirect patterns → suppress field renaming.
            pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
          }

          recordFieldUsage(
            pruneContext,
            dictionaryKey,
            fields && fields.size > 0 ? new Set(fields) : 'all'
          );
        };

        for (const [extension, loadExtractor] of frameworkUsageExtractors) {
          const pendingFiles = [...pendingFrameworkAnalysis].filter(
            ([filePath]) => filePath.endsWith(extension)
          );
          if (pendingFiles.length === 0) continue;

          // Compiler not installed: every field is kept
          const extractFieldUsage = await loadExtractor().catch(
            () => undefined
          );

          await Promise.all(
            pendingFiles.map(async ([filePath, bindings]) => {
              const fileCode = await readFile(filePath, 'utf-8').catch(
                () => undefined
              );
              const fieldsByDictionaryKey =
                fileCode === undefined
                  ? undefined
                  : extractFieldUsage?.(fileCode, bindings);

              for (const { dictionaryKey } of bindings) {
                mergeFrameworkResult(
                  dictionaryKey,
                  fieldsByDictionaryKey?.get(dictionaryKey)
                );
              }
            })
          );
        }
      }

      // Phase 2.4: Dictionaries the compiler extracts in memory are read
      // from compiled code during `transform`; register their owners so
      // their JSON waits for that analysis.
      if (isTrackingCompilerDictionaries) {
        registerCompilerDictionaryOwners(
          pruneContext,
          mergeDeclarationsByKey(
            readCompilerDeclarations(intlayerConfig),
            readCatalogComponentOwners(intlayerConfig)
          ),
          quotedLiteralsBySource,
          baseDir
        );
      }

      // Phase 2.5: Keep `nest()` targets resolvable — must run before the
      // rename maps of Phase 4 are built.
      const { dictionaries, nestedDictionaryReferences } =
        getDictionaryBuildData();
      preserveNestedDictionaryFields(pruneContext, nestedDictionaryReferences);

      // A collection read as a list (`items.map(…)`) keeps every field:
      // the item fields are read in callbacks the analysis does not follow.
      preserveCollectionListReads(
        pruneContext,
        getCollectionDictionaryKeys(dictionaries)
      );

      // Fallback namespaces need the fields of every dictionary. Otherwise
      // only inspect dictionaries whose usage could trigger a warning.
      const { dictionaryKeysWithUntrackedBindings } = pruneContext;
      const dictionaryFieldNames = getDictionaryFieldNames(
        compatCallers?.length
          ? dictionaries
          : dictionaries.filter(({ key }) =>
              dictionaryKeysWithUntrackedBindings.has(key)
            )
      );
      if (compatCallers?.length) {
        preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);
      }

      // Phase 3: Warn about untracked field reads.
      logUntrackedBindings(logger, pruneContext, dictionaryFieldNames);

      // Phase 4: Build field-rename map for minification
      // Reads each compiled dictionary JSON to discover the full nested
      // user-defined field structure, then builds a NestedRenameMap that
      // assigns short alphabetic aliases at every level.
      if (shouldRenameFields) {
        const { ownersByDictionaryKey } = pruneContext.compilerDictionaryUsage;

        const renameOptions = {
          pruneContext,
          dictionariesDir,
          dynamicDictionariesDir,
          importModeByDictionaryKey:
            getDictionaryBuildData().importModeByDictionaryKey,
          logger,
        };

        // Those of the compiler are decided once their owner's compiled
        // code has been analysed.
        const renamableDictionaryKeys = [
          ...pruneContext.dictionaryKeyToFieldUsageMap.keys(),
        ].filter((dictionaryKey) => !ownersByDictionaryKey.has(dictionaryKey));

        const resolutions = await parallelize(
          renamableDictionaryKeys,
          (dictionaryKey) => resolveFieldRenameMap(dictionaryKey, renameOptions)
        );

        for (const [
          index,
          dictionaryKey,
        ] of renamableDictionaryKeys.entries()) {
          const resolution = resolutions[index];
          if (!resolution) continue;

          if (resolution.isPartiallyMinified) {
            partiallyMinifiedDictionariesCount += 1;
          }

          pruneContext.dictionaryKeyToFieldRenameMap.set(
            dictionaryKey,
            resolution.renameMap
          );
        }

        if (partiallyMinifiedDictionariesCount > 0) {
          runOnce(
            join(cacheDir, 'intlayer-partial-minify-summary.lock'),
            () => {
              logger([
                `Partially minified`,
                colorizeNumber(partiallyMinifiedDictionariesCount),
                `dictionar${partiallyMinifiedDictionariesCount === 1 ? 'y' : 'ies'}`,
                `(preserved nested keys for opaque fields).`,
              ]);
            },
            { cacheTimeoutMs: 1000 * 5 }
          );
        }
      }
    };

    return [
      intlayerVueAsyncPlugin(
        intlayerConfig,
        () => getTransformableFiles().paths
      ),

      // Plugin 1: Usage analyser
      {
        name: 'vite-intlayer-usage-analyzer',
        enforce: 'pre',
        // `optimize: true` alone does not rewrite anything in dev: nothing would
        // read the analysis
        apply: (_config, env) =>
          (!!purge || !!minify) && isOptimizedBuild(intlayerConfig, env),

        async buildStart() {
          if (!pruneContext) return;

          // Undefined before Vite 6
          const environmentName: string | undefined = this.environment?.name;

          // The client and server environments of one build read the same
          // sources. A known environment starting again is a watch rebuild, and
          // the compiler writes dictionaries between two environments.
          if (
            currentAnalysis &&
            environmentName &&
            !currentAnalysis.environmentNames.has(environmentName) &&
            !isCompilerExtractingInMemory(intlayerConfig)
          ) {
            currentAnalysis.environmentNames.add(environmentName);
            return currentAnalysis.completion;
          }

          currentAnalysis = {
            environmentNames: new Set(environmentName ? [environmentName] : []),
            completion: analyzeSources(pruneContext),
          };

          return currentAnalysis.completion;
        },
      },

      // Plugin 2: Babel transform
      {
        name: 'vite-intlayer-babel-transform',
        enforce: 'post', // Run after framework transformations (e.g. Vue SFC)
        apply: (_config, env) => {
          if (!isOptimizedBuild(intlayerConfig, env)) return false;

          runOnce(
            join(cacheDir, 'intlayer-optimize-plugin-enabled.lock'),
            () => {
              logger([
                `Build optimization ${colorize('enabled', ANSIColors.GREEN)}`,
                colorize('(import mode:', ANSIColors.GREY_DARK),
                colorize(importMode ?? IMPORT_MODE, ANSIColors.BLUE),
                colorize(')', ANSIColors.GREY_DARK),
              ]);

              // The minify plugin reports the field-rename step standing down
              // when the editor is enabled, so this line stays a plain one.
              if (minify) {
                logger(
                  `Dictionary minification ${colorize('enabled', ANSIColors.GREEN)}`
                );
              }

              if (purge) {
                logger(
                  `Dictionary purge unused keys ${colorize('enabled', ANSIColors.GREEN)}`
                );
              }
            },
            { cacheTimeoutMs: 1000 * 10 }
          );

          return true;
        },

        transform: {
          filter: {
            id: SOURCE_MODULE_PATTERN,
            // `getDictionaries`: the dictionaries entry, which exports it
            code: buildUsageCheckRegex([
              ...compatCallerNames,
              'getDictionaries',
            ]),
          },
          handler: async (sourceCode, moduleId, options) => {
            // Strip query parameters added by Vue/Svelte loaders
            // e.g. "HelloWorld.vue?vue&type=script&setup=true&lang.ts" → "HelloWorld.vue"
            const sourceFilePath = toPosixModuleId(moduleId);

            if (!SOURCE_FILE_REGEX.test(sourceFilePath)) return null;

            const isDictionaryEntryFile =
              sourceFilePath === dictionariesEntryPath;
            const isUsingIntlayer = usageCheckRegex.test(sourceCode);

            if (!isUsingIntlayer && !isDictionaryEntryFile) return null;

            const { list: filesList, paths } = getTransformableFiles();
            if (!paths.has(sourceFilePath)) return null;

            // Field rename + optimize (useIntlayer('key') → useDictionary(_hash))
            // in a single Babel pass: the rename runs first, before the optimize
            // step erases the dictionary key it keys off.
            const fieldRenamePruneContext =
              shouldRenameFields && pruneContext && isUsingIntlayer
                ? pruneContext
                : undefined;

            const isServer = options?.ssr === true;

            const transformResult = await optimizeSourceFile(
              sourceCode,
              sourceFilePath,
              {
                optimize,
                dictionariesDir,
                dictionariesEntryPath,
                unmergedDictionariesEntryPath,
                unmergedDictionariesDir,
                dynamicDictionariesDir,
                dynamicDictionariesEntryPath,
                fetchDictionariesDir,
                fetchDictionariesEntryPath,
                importMode,
                filesList,
                replaceDictionaryEntry:
                  optimize !== false && !keepsDictionaryRegistry,
                registryDictionaryKeys: isDictionaryEntryFile
                  ? getRegistryDictionaryKeys()
                  : undefined,
                nestingDictionaryKeys:
                  getDictionaryBuildData().nestingDictionaryKeys,
                dictionaryModeMap:
                  getDictionaryBuildData().importModeByDictionaryKey,
                isServer,
                // A server bundle is not downloaded: its size does not matter
                onSynchronousRead: isServer
                  ? undefined
                  : (dictionaryKey) =>
                      warnSynchronousRead(dictionaryKey, sourceFilePath),
                compatCallers,
              },
              fieldRenamePruneContext
            );

            if (!transformResult) return null;

            return {
              code: transformResult.code,
              map: transformResult.map as any,
            };
          },
        },
      },
    ];
  } catch (pluginInitError) {
    console.warn(
      '[vite-intlayer] Failed to initialise optimization plugin:',
      pluginInitError
    );
    return [];
  }
};
