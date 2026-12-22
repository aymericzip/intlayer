import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  analyzeFieldUsageInFile,
  buildUsageCheckRegex,
  type CallerDescriptor,
  getCollectionDictionaryKeys,
  getDictionaryFieldNames,
  INTLAYER_USAGE_REGEX,
  logUntrackedBindings,
  optimizeSourceFile,
  type PruneContext,
  preserveCollectionListReads,
  preserveFallbackNamespaceFields,
  preserveNestedDictionaryFields,
  resolveDictionaryRegistryKeys,
  SOURCE_FILE_REGEX,
} from '@intlayer/babel';
import { requiresDictionaryRegistry } from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { IMPORT_MODE } from '@intlayer/config/defaultValues';
import {
  colorize,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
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
    const editorEnabled = intlayerConfig.editor.enabled;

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

    const componentFilesList =
      buildComponentFilesList(intlayerConfig).map(normalizePath);

    const transformableFilesList = [
      ...componentFilesList,
      dictionariesEntryPath,
    ];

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

      const importModeByDictionaryKey: Record<string, ImportMode> = {};

      for (const dictionary of dictionaries) {
        importModeByDictionaryKey[dictionary.key] =
          dictionary.importMode ?? importMode ?? IMPORT_MODE;
      }

      dictionaryBuildData = {
        dictionaries,
        importModeByDictionaryKey,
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

    const isBuildOptimizeEnabled = (
      _config: unknown,
      env: { command: string }
    ) => {
      const isBuildCommand = env.command === 'build';
      return (optimize === undefined && isBuildCommand) || optimize === true;
    };

    // Field renaming rewrites the content keys the interpreter walks, so the
    // `keyPath` reported by `ContentSelector` would no longer resolve against
    // the unmerged dictionaries the visual editor edits. Purging and the
    // keyPath-neutral part of minification stay active while the editor is on.
    // Live sync serves content with the original field names.
    const isFieldRenameEnabled =
      !editorEnabled && !intlayerConfig.liveContent.enabled && !!minify;

    const isAnalysisEnabled = (_config: unknown, env: { command: string }) =>
      (!!purge || !!minify) && isBuildOptimizeEnabled(_config, env);

    // Compat callers the optimize pass cannot bind (`$_('home.title')`, a
    // bare `useI18n()`) still read the runtime registry: emptying it would
    // leave those call sites with no dictionary at all.
    const keepsDictionaryRegistry = requiresDictionaryRegistry(
      compatCallers ?? []
    );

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

    return [
      intlayerVueAsyncPlugin(intlayerConfig, transformableFilesList),

      // Plugin 1: Usage analyser
      {
        name: 'vite-intlayer-usage-analyzer',
        enforce: 'pre',
        apply: isAnalysisEnabled,

        buildStart: async () => {
          if (!pruneContext) return;

          const extraCallerNames = (compatCallers ?? []).map(
            (caller) => caller.callerName
          );
          const usageCheckRegex = buildUsageCheckRegex(extraCallerNames);

          const isTrackingCompilerDictionaries =
            isCompilerExtractingInMemory(intlayerConfig);

          /** Quoted literals of each source calling a reader, by path. */
          const quotedLiteralsBySource = new Map<string, Set<string>>();

          // Phase 1: Babel-based field-usage analysis for all component files
          await Promise.all(
            componentFilesList.map(async (sourceFilePath) => {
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
                  pruneContext.dictionariesSkippingFieldRename.add(
                    dictionaryKey
                  );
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
                pruneContext.hasUnparsableSourceFiles = true;
                logger(
                  [
                    `Could not parse`,
                    formatPath(sourceFilePath),
                    `for field-usage analysis.`,
                    'Dictionaries whose usage cannot be confirmed will not be pruned.',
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
            const vuePending = new Map<
              string,
              { variableName: string; dictionaryKey: string }[]
            >();
            const sveltePending = new Map<
              string,
              { variableName: string; dictionaryKey: string }[]
            >();
            const astroPending = new Map<
              string,
              { variableName: string; dictionaryKey: string }[]
            >();

            for (const [
              filePath,
              entries,
            ] of pruneContext.pendingFrameworkAnalysis) {
              if (filePath.endsWith('.vue')) {
                vuePending.set(filePath, entries);
              } else if (filePath.endsWith('.svelte')) {
                sveltePending.set(filePath, entries);
              } else if (filePath.endsWith('.astro')) {
                astroPending.set(filePath, entries);
              }
            }

            /** Merge framework-extracted field usage into pruneContext. */
            const mergeFrameworkResult = (
              dictionaryKey: string,
              fields: Set<string> | undefined
            ): void => {
              if (fields && fields.size > 0) {
                // The Babel rename plugin cannot update source-code property
                // accesses for SFC indirect patterns → suppress field renaming.
                pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);

                const existing =
                  pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);
                if (existing === 'all') return;

                const merged =
                  existing instanceof Set
                    ? new Set([...existing, ...fields])
                    : new Set(fields);
                pruneContext.dictionaryKeyToFieldUsageMap.set(
                  dictionaryKey,
                  merged
                );
              } else {
                pruneContext.dictionaryKeyToFieldUsageMap.set(
                  dictionaryKey,
                  'all'
                );
              }
            };

            // Vue files
            if (vuePending.size > 0) {
              let extractVueIntlayerFieldUsage:
                | ((
                    code: string,
                    vars: { variableName: string; dictionaryKey: string }[]
                  ) => Map<string, Set<string>>)
                | null = null;

              try {
                const vueCompiler = await import('@intlayer/vue-compiler');
                extractVueIntlayerFieldUsage =
                  vueCompiler.extractVueIntlayerFieldUsage;
              } catch {
                // @intlayer/vue-compiler not installed – fall back to 'all'
              }

              for (const [filePath, entries] of vuePending) {
                if (!extractVueIntlayerFieldUsage) {
                  for (const { dictionaryKey } of entries) {
                    mergeFrameworkResult(dictionaryKey, undefined);
                  }
                  continue;
                }

                let fileCode: string;
                try {
                  fileCode = await readFile(filePath, 'utf-8');
                } catch {
                  for (const { dictionaryKey } of entries) {
                    mergeFrameworkResult(dictionaryKey, undefined);
                  }
                  continue;
                }

                const result = extractVueIntlayerFieldUsage(fileCode, entries);
                for (const { dictionaryKey } of entries) {
                  mergeFrameworkResult(
                    dictionaryKey,
                    result.get(dictionaryKey)
                  );
                }
              }
            }

            // Svelte files
            if (sveltePending.size > 0) {
              let extractSvelteIntlayerFieldUsage:
                | ((
                    code: string,
                    vars: { variableName: string; dictionaryKey: string }[]
                  ) => Map<string, Set<string>>)
                | null = null;

              try {
                const svelteCompiler =
                  await import('@intlayer/svelte-compiler');
                extractSvelteIntlayerFieldUsage =
                  svelteCompiler.extractSvelteIntlayerFieldUsage;
              } catch {
                // @intlayer/svelte-compiler not installed – fall back to 'all'
              }

              for (const [filePath, entries] of sveltePending) {
                if (!extractSvelteIntlayerFieldUsage) {
                  for (const { dictionaryKey } of entries) {
                    mergeFrameworkResult(dictionaryKey, undefined);
                  }
                  continue;
                }

                let fileCode: string;
                try {
                  fileCode = await readFile(filePath, 'utf-8');
                } catch {
                  for (const { dictionaryKey } of entries) {
                    mergeFrameworkResult(dictionaryKey, undefined);
                  }
                  continue;
                }

                const result = extractSvelteIntlayerFieldUsage(
                  fileCode,
                  entries
                );
                for (const { dictionaryKey } of entries) {
                  mergeFrameworkResult(
                    dictionaryKey,
                    result.get(dictionaryKey)
                  );
                }
              }
            }

            // Astro files
            // Frontmatter variables are used in the HTML template, which is not
            // visible to Babel's scope analysis.  Scan the template section for
            // `variableName.fieldName` accesses using a lightweight regex pass.
            if (astroPending.size > 0) {
              for (const [filePath, entries] of astroPending) {
                let fileCode: string;
                try {
                  fileCode = await readFile(filePath, 'utf-8');
                } catch {
                  for (const { dictionaryKey } of entries) {
                    mergeFrameworkResult(dictionaryKey, undefined);
                  }
                  continue;
                }

                // Extract only the template (everything after the closing ---).
                // The frontmatter was already handled by Babel in Phase 1.
                const fenceMatch = /^---\r?\n[\s\S]*?\r?\n---/.exec(fileCode);
                const template = fenceMatch
                  ? fileCode.slice(fenceMatch.index + fenceMatch[0].length)
                  : fileCode;

                for (const { variableName, dictionaryKey } of entries) {
                  const escapedVar = variableName.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    '\\$&'
                  );
                  const fieldRe = new RegExp(
                    `\\b${escapedVar}\\.([a-zA-Z_$][a-zA-Z0-9_$]*)`,
                    'g'
                  );
                  const foundFields = new Set<string>();
                  let m = fieldRe.exec(template);
                  while (m !== null) {
                    foundFields.add(m[1]!);
                    m = fieldRe.exec(template);
                  }
                  mergeFrameworkResult(
                    dictionaryKey,
                    foundFields.size > 0 ? foundFields : undefined
                  );
                }
              }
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
          preserveNestedDictionaryFields(
            pruneContext,
            nestedDictionaryReferences
          );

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
          if (isFieldRenameEnabled) {
            const { ownersByDictionaryKey } =
              pruneContext.compilerDictionaryUsage;

            for (const dictionaryKey of pruneContext.dictionaryKeyToFieldUsageMap.keys()) {
              // Decided once its owner's compiled code has been analysed.
              if (ownersByDictionaryKey.has(dictionaryKey)) continue;

              const resolution = await resolveFieldRenameMap(dictionaryKey, {
                pruneContext,
                dictionariesDir,
                dynamicDictionariesDir,
                importModeByDictionaryKey:
                  getDictionaryBuildData().importModeByDictionaryKey,
                logger,
              });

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
        },
      },

      // Plugin 2: Babel transform
      {
        name: 'vite-intlayer-babel-transform',
        enforce: 'post', // Run after framework transformations (e.g. Vue SFC)
        apply: (_config, env) => {
          const isBuildCommand = env.command === 'build';
          const isEnabled =
            (optimize === undefined && isBuildCommand) || optimize === true;

          if (!isBuildCommand || !isEnabled) return false;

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

        transform: async (sourceCode, moduleId, options) => {
          // Strip query parameters added by Vue/Svelte loaders
          // e.g. "HelloWorld.vue?vue&type=script&setup=true&lang.ts" → "HelloWorld.vue"
          const sourceFilePath = normalizePath(
            moduleId.split('?', 1)[0] ?? moduleId
          );

          if (!SOURCE_FILE_REGEX.test(sourceFilePath)) return null;
          if (!transformableFilesList.includes(sourceFilePath)) return null;

          const isDictionaryEntryFile =
            sourceFilePath === dictionariesEntryPath;

          // Match native intlayer calls plus any configured compat callers
          // (`useTranslation`, `useTranslations`, …) so compat-only files are
          // still optimized.
          const optimizeUsageRegex = compatCallers?.length
            ? buildUsageCheckRegex(
                compatCallers.map((caller) => caller.callerName)
              )
            : INTLAYER_USAGE_REGEX;

          const isUsingIntlayer = optimizeUsageRegex.test(sourceCode);
          if (!isUsingIntlayer && !isDictionaryEntryFile) return null;

          // Field rename + optimize (useIntlayer('key') → useDictionary(_hash))
          // in a single Babel pass: the rename runs first, before the optimize
          // step erases the dictionary key it keys off.
          const fieldRenamePruneContext =
            isFieldRenameEnabled && pruneContext && isUsingIntlayer
              ? pruneContext
              : undefined;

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
              fetchDictionariesEntryPath: join(
                mainDir,
                'fetch_dictionaries.mjs'
              ),
              importMode,
              filesList: transformableFilesList,
              replaceDictionaryEntry:
                isBuildOptimizeEnabled(null, { command: 'build' }) &&
                !keepsDictionaryRegistry,
              registryDictionaryKeys: isDictionaryEntryFile
                ? getRegistryDictionaryKeys()
                : undefined,
              nestingDictionaryKeys:
                getDictionaryBuildData().nestingDictionaryKeys,
              dictionaryModeMap:
                getDictionaryBuildData().importModeByDictionaryKey,
              isServer: options?.ssr === true,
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
    ];
  } catch (pluginInitError) {
    console.warn(
      '[vite-intlayer] Failed to initialise optimization plugin:',
      pluginInitError
    );
    return [];
  }
};
