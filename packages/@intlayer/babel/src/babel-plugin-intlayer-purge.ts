import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PluginObject, PluginPass } from '@babel/core';
import { transformSync } from '@babel/core';
import type * as BabelTypes from '@babel/types';
import type { CallerDescriptor } from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import type { NestedFieldReferences } from '@intlayer/core/dictionaryManipulator';
import { formatPath } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  getContentNodeType,
  getNodeContent,
  isNodeOfType,
  NODE_KEY_PREFIX,
  setNodeContent,
  TRANSLATION,
  type TypedNodeModel,
  unescapeFieldKey,
} from '@intlayer/types/nodeType';
import {
  buildNestedRenameMapFromDictionary,
  getNestedRenameEntryAtPath,
} from './babel-plugin-intlayer-field-rename';
import {
  createPruneContext,
  type DictionaryFieldNames,
  makeUsageAnalyzerBabelPlugin,
  type NestedRenameMap,
  type PruneContext,
  preserveCollectionListReads,
  preserveFallbackNamespaceFields,
  preserveNestedDictionaryFields,
  readTopLevelFieldNames,
  recordFieldUsage,
} from './babel-plugin-intlayer-usage-analyzer';
import { extractScriptBlocks } from './extractScriptBlocks';
import { getInternalTransformOptions } from './internalTransform';
import { getUsageCheckRegex, SOURCE_FILE_REGEX } from './transformers';

// ── Plugin options ────────────────────────────────────────────────────────────

/**
 * Pre-resolved options accepted by {@link intlayerPurgeBabelPlugin}.
 *
 * All values are resolved at babel.config.js load time (via
 * {@link getPurgePluginOptions}) so the plugin itself does not need to read
 * the configuration file on every file transform.
 */
export type PurgePluginOptions = {
  /**
   * Absolute path to the project root.  Used as the cache key for the shared
   * {@link PruneContext} so two Babel transform pipelines for different
   * workspaces in the same process do not share state.
   */
  baseDir: string;

  /**
   * When `true`, remove unused content fields from compiled dictionary JSON
   * files.  Mirrors `build.purge` in `intlayer.config.ts`.
   */
  purge: boolean;

  /**
   * When `true`, rename content fields to short alphabetic aliases
   * (`title` → `a`, etc.) and strip top-level metadata from compiled
   * dictionaries.  Mirrors `build.minify` in `intlayer.config.ts`.
   */
  minify: boolean;

  /**
   * Build optimisation toggle.  `undefined` means "auto" (active for
   * production builds).  When explicitly `false`, the plugin is a no-op.
   * Mirrors `build.optimize`.
   */
  optimize: boolean | undefined;

  /**
   * When `true` the plugin still purges and minifies, but skips field renaming
   * so the `keyPath` reported to the visual editor keeps matching the unmerged
   * dictionaries it edits.  Mirrors `editor.enabled`.
   */
  editorEnabled: boolean;

  /**
   * When `true`, field renaming is skipped: content served by `intlayer live`
   * keeps the original field names.  Mirrors `liveContent.enabled`.
   */
  liveSyncEnabled?: boolean;

  /**
   * Absolute path to the compiled static dictionaries directory
   * (`.intlayer/dictionaries/` by default).
   */
  dictionariesDir: string;

  /**
   * Absolute path to the compiled per-locale dynamic dictionaries directory
   * (`.intlayer/dynamic_dictionaries/` by default).
   */
  dynamicDictionariesDir: string;

  /**
   * Pre-built list of component source file paths to analyse for field-usage.
   * Populated by {@link getPurgePluginOptions} from the intlayer config's
   * `content` glob patterns.
   */
  componentFilesList: string[];

  /**
   * Dictionaries referenced through `nest()`, mapped to the top-level fields
   * those references read (`'all'` when the whole dictionary is nested).
   *
   * Those fields are resolved at runtime by `getNesting` using their original
   * names, so they must survive purging and must never be renamed.
   */
  nestedDictionaryReferences?: Map<string, NestedFieldReferences>;

  /**
   * Top-level field names of every dictionary. With compat callers, a field
   * a `t()` key reads but its namespace lacks may be served by a fallback
   * namespace (i18next `fallbackNS`), so it is kept in every dictionary
   * declaring it.
   */
  dictionaryFieldNames?: DictionaryFieldNames;

  /**
   * Keys of the collections (dictionaries declaring `item`). A collection
   * read as a list (`items.map(…)`) is never purged, since its item fields are
   * read in callbacks the analysis does not follow.
   */
  collectionDictionaryKeys?: ReadonlySet<string>;

  /**
   * Per-dictionary import-mode overrides, keyed by dictionary `key`.
   * Dictionaries with mode `'fetch'` are excluded from field renaming because
   * their JSON is served from a remote API using the original field names.
   */
  dictionaryKeyToImportModeMap: Record<
    string,
    'static' | 'dynamic' | 'fetch' | undefined
  >;

  /**
   * Compat-adapter namespace caller configurations.
   *
   * When set, the usage analyser recognises these additional translation
   * function patterns and maps them to dictionary field usage.  Each compat
   * adapter package (e.g. `@intlayer/react-i18next`) provides its own caller
   * list; they are NOT hardcoded here so that `@intlayer/babel` stays
   * framework-agnostic.
   *
   * Defaults to `[]` (no compat callers) when omitted.
   */
  compatCallers?: CallerDescriptor[];

  /**
   * Logging configuration used to report what the pipeline purged and
   * minified, so a Babel- or SWC-driven build prints the same summary as the
   * Vite one.  Mirrors `log` in `intlayer.config.ts`; omit to fall back to the
   * logger defaults.
   */
  logConfig?: Pick<IntlayerConfig, 'log'>;
};

/** Application logger used to report the pipeline's progress. */
type PurgeLogger = ReturnType<typeof getAppLogger>;

// ── Shared module-level state ─────────────────────────────────────────────────

/**
 * Cache of built {@link PruneContext} objects, keyed by the project's
 * `baseDir`.  Each context is built exactly once per Node.js process:
 * {@link runIntlayerPurgePipeline} registers the context before running so every
 * subsequent transform is a no-op cache hit.
 */
const _pruneContextCache = new Map<string, PruneContext>();

/**
 * Returns the shared {@link PruneContext} for the given base directory, or
 * `null` if {@link intlayerPurgeBabelPlugin} has not yet been initialised for
 * that directory.
 *
 * Used by {@link intlayerMinifyBabelPlugin} to read the rename map without
 * creating a circular dependency.
 */
export const getSharedPruneContext = (baseDir: string): PruneContext | null =>
  _pruneContextCache.get(baseDir) ?? null;

// ── Dictionary JSON types ─────────────────────────────────────────────────────

type TranslationNode = TypedNodeModel<
  typeof TRANSLATION,
  Record<string, unknown>
>;

/** Compiled dictionary JSON: static (every locale) or per-locale dynamic. */
export type CompiledDictionaryJson = {
  key: string;
  content: TranslationNode | Record<string, unknown>;
  locale?: string;
  [extraKey: string]: unknown;
};

// ── Type guards ───────────────────────────────────────────────────────────────

const isTranslationNode = (value: unknown): value is TranslationNode =>
  isNodeOfType(value, TRANSLATION) &&
  typeof getNodeContent(value, TRANSLATION) === 'object';

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// ── Prune helpers ───────────────────────────────

type PruneResult = {
  prunedDictionary: CompiledDictionaryJson;
  wasRecognised: boolean;
};

/** Whether a compiled JSON is a qualified group (content keyed by entry id). */
const isQualifiedGroupJson = (dictionary: Record<string, unknown>): boolean =>
  Array.isArray(dictionary.qualifierTypes) && isPlainRecord(dictionary.content);

/**
 * Prunes every entry of a qualified group with `pruneEntry`, keeping the
 * composite ids (and the group's `qualifierTypes` / `metadata`) intact.
 */
const pruneQualifiedGroupContent = (
  dictionary: CompiledDictionaryJson,
  usedFieldNames: Set<string>,
  pruneEntry: (
    entry: CompiledDictionaryJson,
    usedFieldNames: Set<string>
  ) => PruneResult
): PruneResult => {
  const prunedEntries: Record<string, unknown> = {};

  for (const [entryId, entryContent] of Object.entries(
    dictionary.content as Record<string, unknown>
  )) {
    const { prunedDictionary, wasRecognised } = pruneEntry(
      {
        key: dictionary.key,
        content: entryContent as CompiledDictionaryJson['content'],
      },
      usedFieldNames
    );

    if (!wasRecognised) {
      return { prunedDictionary: dictionary, wasRecognised: false };
    }

    prunedEntries[entryId] = prunedDictionary.content;
  }

  return {
    prunedDictionary: { ...dictionary, content: prunedEntries },
    wasRecognised: true,
  };
};

/**
 * Returns a copy of `record` keeping only the fields listed in
 * `usedFieldNames`. An escaped key is matched by the name source code reads
 * (`$$price` is kept when `$price` is used). A content
 * node (a Markdown file read as `content.metadata.title`) has no user-defined
 * field: it is kept whole.
 */
const filterRecordByUsedFields = (
  record: Record<string, unknown>,
  usedFieldNames: Set<string>
): Record<string, unknown> => {
  if (getContentNodeType(record)) return record;

  const filteredRecord: Record<string, unknown> = {};
  for (const [fieldKey, fieldValue] of Object.entries(record)) {
    if (usedFieldNames.has(unescapeFieldKey(fieldKey))) {
      filteredRecord[fieldKey] = fieldValue;
    }
  }
  return filteredRecord;
};

/**
 * Removes unused fields from a **static** dictionary (all locales in one
 * file). Supports shape A (translation node at the root) and shape B (flat
 * record of translation nodes per field).
 */
const pruneStaticDictionaryContent = (
  dictionary: CompiledDictionaryJson,
  usedFieldNames: Set<string>
): PruneResult => {
  const { content } = dictionary;

  // Shape A: { $t: { en: { f1, f2 } } }
  if (isTranslationNode(content)) {
    const translations = getNodeContent(content, TRANSLATION);
    const firstLocaleValue = Object.values(translations)[0];
    if (isPlainRecord(firstLocaleValue)) {
      const prunedTranslation: Record<string, unknown> = {};
      for (const [locale, localeContent] of Object.entries(translations)) {
        prunedTranslation[locale] = isPlainRecord(localeContent)
          ? filterRecordByUsedFields(localeContent, usedFieldNames)
          : localeContent;
      }
      return {
        prunedDictionary: {
          ...dictionary,
          content: setNodeContent(content, TRANSLATION, prunedTranslation),
        },
        wasRecognised: true,
      };
    }
  }

  // Shape B: { field1: { $t: … }, field2: { … } }
  if (isPlainRecord(content) && !getContentNodeType(content)) {
    return {
      prunedDictionary: {
        ...dictionary,
        content: filterRecordByUsedFields(content, usedFieldNames),
      },
      wasRecognised: true,
    };
  }

  return { prunedDictionary: dictionary, wasRecognised: false };
};

/**
 * Removes unused fields from a **dynamic / per-locale** dictionary file
 * (one JSON per locale, flat `content` record).
 */
const pruneDynamicDictionaryContent = (
  dictionary: CompiledDictionaryJson,
  usedFieldNames: Set<string>
): PruneResult => {
  const { content } = dictionary;
  if (!isPlainRecord(content)) {
    return { prunedDictionary: dictionary, wasRecognised: false };
  }
  return {
    prunedDictionary: {
      ...dictionary,
      content: filterRecordByUsedFields(content, usedFieldNames),
    },
    wasRecognised: true,
  };
};

// ── Minify helpers ─────────────────────────────

/**
 * Recursively renames user-defined content fields using `renameMap` (mirrors
 * `buildNestedRenameMapFromContent`): arrays are transparent, the keys of a
 * content node (`$t`, `$variable`…) and the locales of a translation are never
 * renamed, and other nodes are kept whole.
 */
const renameContentRecursively = (
  value: unknown,
  renameMap: NestedRenameMap
): unknown => {
  if (Array.isArray(value)) {
    return (value as unknown[]).map((element) =>
      renameContentRecursively(element, renameMap)
    );
  }
  if (!value || typeof value !== 'object') return value;

  const record = value as Record<string, unknown>;
  const nodeType = getContentNodeType(record);

  // Translation node: recurse into each locale value with the same map.
  if (nodeType === TRANSLATION) {
    const translations = getNodeContent(record, TRANSLATION);

    if (!isPlainRecord(translations)) return record;

    const renamedTranslation: Record<string, unknown> = {};
    for (const [locale, localeValue] of Object.entries(translations)) {
      renamedTranslation[locale] = renameContentRecursively(
        localeValue,
        renameMap
      );
    }
    return setNodeContent(record, TRANSLATION, renamedTranslation);
  }

  // Other content nodes are leaves of the rename map: keep them whole.
  if (nodeType) return record;

  // User-defined record: rename keys and recurse into values. A `$` key (an
  // escaped field, or a node key misplaced next to fields) keeps its name.
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(record)) {
    const renameEntry = key.startsWith(NODE_KEY_PREFIX)
      ? undefined
      : renameMap.get(key);
    if (renameEntry) {
      result[renameEntry.shortName] = renameContentRecursively(
        val,
        renameEntry.children
      );
    } else {
      result[key] = val;
    }
  }
  return result;
};

/**
 * Applies a {@link NestedRenameMap} to a compiled dictionary: renames the
 * fields of its `content` and `metadata`, never its top-level keys.
 *
 * @param dictionary - Compiled dictionary, qualified groups included.
 * @param renameMap - Rename map of the dictionary.
 */
export const renameCompiledDictionary = (
  dictionary: Record<string, unknown>,
  renameMap: NestedRenameMap
): Record<string, unknown> => {
  const content = dictionary.content;
  if (!content || typeof content !== 'object' || Array.isArray(content))
    return dictionary;

  // A qualified group keys its content (and metadata) by composite id: rename
  // inside each entry, never the ids themselves.
  if (isQualifiedGroupJson(dictionary)) {
    const renameEntries = (entries: unknown): unknown =>
      isPlainRecord(entries)
        ? Object.fromEntries(
            Object.entries(entries).map(([entryId, entryNode]) => [
              entryId,
              renameContentRecursively(entryNode, renameMap),
            ])
          )
        : entries;

    return {
      ...dictionary,
      content: renameEntries(content),
      ...(dictionary.metadata !== undefined && {
        metadata: renameEntries(dictionary.metadata),
      }),
    };
  }

  // Metadata is read through the same (renamed) call sites as the content.
  return {
    ...dictionary,
    content: renameContentRecursively(content, renameMap),
    ...(dictionary.metadata !== undefined && {
      metadata: renameContentRecursively(dictionary.metadata, renameMap),
    }),
  };
};

// ── Synchronous source-file analysis ─────────────────────────────────────────

/**
 * Runs the usage-analyser Babel plugin synchronously on a single code block,
 * accumulating results into `pruneContext`.
 */
const analyzeCodeBlockSync = (
  code: string,
  sourceFilePath: string,
  pruneContext: PruneContext,
  compatCallers?: CallerDescriptor[],
  sfcSource?: string
): void => {
  try {
    transformSync(code, {
      ...getInternalTransformOptions(sourceFilePath, [
        makeUsageAnalyzerBabelPlugin(pruneContext, {
          compatCallers,
          sfcSource,
        }),
      ]),
      ast: false,
      code: false,
    });
  } catch {
    pruneContext.hasUnparsableSourceFiles = true;
  }
};

/**
 * Reads a source file from disk and runs the usage-analyser synchronously.
 * SFC files (Vue / Svelte) are handled by extracting script blocks first.
 */
const analyzeSourceFileSync = (
  sourceFilePath: string,
  pruneContext: PruneContext,
  compatCallers?: CallerDescriptor[]
): void => {
  let code: string;
  try {
    code = readFileSync(sourceFilePath, 'utf-8');
  } catch {
    return;
  }

  const usageCheckRegex = getUsageCheckRegex(compatCallers);

  if (!usageCheckRegex.test(code)) return;

  const scriptBlocks = extractScriptBlocks(sourceFilePath, code);
  for (const block of scriptBlocks) {
    if (!usageCheckRegex.test(block.content)) continue;
    analyzeCodeBlockSync(
      block.content,
      sourceFilePath,
      pruneContext,
      compatCallers,
      // Template calls (`{$_('home.title')}`) live outside the script blocks.
      block.contentStartOffset > 0 ? code : undefined
    );
  }
};

// ── Build rename maps ─────────────────────────────────────────────────────────

/**
 * Reads compiled dictionary JSON files to build the nested field-rename maps,
 * mirroring the Phase 4 logic in the Vite `intlayerOptimize` plugin's
 * `buildStart` hook.  Results are stored in
 * `pruneContext.dictionaryKeyToFieldRenameMap`.
 */
const buildRenameMapsSynchronously = (
  dictionariesDir: string,
  dynamicDictionariesDir: string,
  dictionaryKeyToImportModeMap: PurgePluginOptions['dictionaryKeyToImportModeMap'],
  pruneContext: PruneContext,
  logger: PurgeLogger
): void => {
  let partiallyMinifiedDictionariesCount = 0;

  for (const [
    dictionaryKey,
    fieldUsage,
  ] of pruneContext.dictionaryKeyToFieldUsageMap) {
    if (fieldUsage === 'all') continue;
    if (dictionaryKeyToImportModeMap[dictionaryKey] === 'fetch') continue;
    if (pruneContext.dictionariesSkippingFieldRename.has(dictionaryKey))
      continue;

    let compiledDictionary: unknown = null;

    const staticJsonPath = join(dictionariesDir, `${dictionaryKey}.json`);
    if (existsSync(staticJsonPath)) {
      try {
        compiledDictionary = JSON.parse(readFileSync(staticJsonPath, 'utf-8'));
      } catch {
        // Fall through to dynamic dict.
      }
    }

    if (!compiledDictionary) {
      const dynamicDirPath = join(
        dynamicDictionariesDir,
        DYNAMIC_DICTIONARIES_JSON_SUBDIR,
        dictionaryKey
      );
      if (existsSync(dynamicDirPath)) {
        try {
          const localeFiles = readdirSync(dynamicDirPath);
          const firstJsonFile = localeFiles.find((file) =>
            file.endsWith('.json')
          );
          if (firstJsonFile) {
            compiledDictionary = JSON.parse(
              readFileSync(join(dynamicDirPath, firstJsonFile), 'utf-8')
            );
          }
        } catch {
          // Dictionary not readable – skip rename for this key.
        }
      }
    }

    const nestedRenameMap =
      buildNestedRenameMapFromDictionary(compiledDictionary);

    if (!nestedRenameMap) continue;

    // Preserve children of opaque values to avoid breaking child components.
    const opaqueFieldMap =
      pruneContext.dictionaryKeysWithOpaqueFields.get(dictionaryKey);
    if (opaqueFieldMap) {
      const dangerousOccurrences = [...opaqueFieldMap.values()].filter(
        (occurrence) =>
          (getNestedRenameEntryAtPath(nestedRenameMap, occurrence.fieldPath)
            ?.children.size ?? 0) > 0
      );

      if (dangerousOccurrences.length > 0) {
        partiallyMinifiedDictionariesCount += 1;

        logger(
          [
            `Dictionary`,
            colorizeKey(dictionaryKey),
            `partially minified.`,
            ...dangerousOccurrences.flatMap((occurrence) => [
              `\n    Opaque field:`,
              colorize(`'${occurrence.fieldPath.join('.')}'`, ANSIColors.BLUE),
              `(nested keys preserved for stability).`,
              ...occurrence.locations.map(
                (location) => `\n      at ${formatPath(location)}`
              ),
            ]),
          ],
          { level: 'warn', isVerbose: true }
        );

        for (const occurrence of dangerousOccurrences) {
          const renameEntry = getNestedRenameEntryAtPath(
            nestedRenameMap,
            occurrence.fieldPath
          );
          if (renameEntry) {
            renameEntry.children = new Map();
          }
        }
      }
    }

    if (nestedRenameMap.size > 0) {
      pruneContext.dictionaryKeyToFieldRenameMap.set(
        dictionaryKey,
        nestedRenameMap
      );
    }
  }

  if (partiallyMinifiedDictionariesCount > 0) {
    logger([
      `Partially minified`,
      colorizeNumber(partiallyMinifiedDictionariesCount),
      `dictionar${partiallyMinifiedDictionariesCount === 1 ? 'y' : 'ies'}`,
      `(preserved nested keys for opaque fields).`,
    ]);
  }
};

// ── Dictionary file writing ───────────────────────────────────────────────────

/** Outcome of {@link purgeCompiledDictionary}. */
export type DictionaryPurgeResult =
  /** No usage recorded, every field read, or a structure skipped earlier. */
  | { status: 'kept' }
  /** Content shape not understood: the dictionary is skipped from now on. */
  | { status: 'unrecognised' }
  | {
      status: 'pruned';
      dictionary: CompiledDictionaryJson;
      /** Top-level fields no source file reads. */
      removedFieldNames: string[];
    };

/**
 * Removes from a compiled dictionary the top-level fields no source file
 * reads, according to the usage recorded in `pruneContext` (see
 * {@link analyzeProjectFieldUsage}). Pure: the input is not mutated.
 *
 * @param dictionaryKind - `static` for `{ $t: { [locale]: … } }`
 *   dictionaries, `dynamic` for a per-locale chunk.
 */
export const purgeCompiledDictionary = (
  dictionary: CompiledDictionaryJson,
  dictionaryKind: 'static' | 'dynamic',
  pruneContext: PruneContext
): DictionaryPurgeResult => {
  const { key: dictionaryKey } = dictionary;

  if (pruneContext.dictionariesWithEdgeCases.has(dictionaryKey)) {
    return { status: 'kept' };
  }

  const fieldUsage =
    pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);

  if (!fieldUsage || fieldUsage === 'all') return { status: 'kept' };

  const pruneDictionaryContent =
    dictionaryKind === 'static'
      ? pruneStaticDictionaryContent
      : pruneDynamicDictionaryContent;
  const isQualifiedGroup = isQualifiedGroupJson(dictionary);
  const originalFieldNames =
    readTopLevelFieldNames(
      isQualifiedGroup
        ? Object.values(dictionary.content)[0]
        : dictionary.content
    ) ?? [];
  const { prunedDictionary, wasRecognised } = isQualifiedGroup
    ? pruneQualifiedGroupContent(
        dictionary,
        fieldUsage,
        pruneStaticDictionaryContent
      )
    : pruneDictionaryContent(dictionary, fieldUsage);

  if (!wasRecognised) {
    pruneContext.dictionariesWithEdgeCases.add(dictionaryKey);
    return { status: 'unrecognised' };
  }

  return {
    status: 'pruned',
    dictionary: prunedDictionary,
    removedFieldNames: originalFieldNames.filter(
      (fieldName) => !fieldUsage.has(fieldName)
    ),
  };
};

/**
 * Running totals of the purge, reported once the whole pipeline is done.
 */
type PurgeStats = {
  /** Dictionary key → number of fields removed from it. */
  prunedFieldsCountPerDictionary: Map<string, number>;
  /**
   * Dictionary keys whose "pruned fields" line has already been printed.  A
   * key spans several files (one static, one per locale), and they all remove
   * the same fields.
   */
  loggedPrunedDictionaryKeys: Set<string>;
  /**
   * Dictionary keys whose "analysis is incomplete" warning has already been
   * printed, deduplicated the same way.
   */
  loggedIncompleteAnalysisKeys: Set<string>;
};

/**
 * Reads a compiled dictionary JSON file, applies the purge and/or minify
 * transformations, and writes it back in-place when something changed.
 *
 * `dictionaryKind` selects the prune strategy and the minified output shape:
 * static dictionaries keep `{ key, content }`, dynamic per-locale
 * dictionaries additionally keep `locale`.
 */
const processDictionaryFile = (
  filePath: string,
  dictionaryKind: 'static' | 'dynamic',
  pruneContext: PruneContext,
  shouldPurge: boolean,
  shouldMinify: boolean,
  logger: PurgeLogger,
  stats: PurgeStats
): void => {
  let parsedDict: CompiledDictionaryJson;
  try {
    parsedDict = JSON.parse(
      readFileSync(filePath, 'utf-8')
    ) as CompiledDictionaryJson;
  } catch {
    return; // Unreadable or invalid JSON – leave file unchanged.
  }

  const { key: dictionaryKey } = parsedDict;

  if (!dictionaryKey) {
    logger(
      [
        `Dictionary file`,
        formatPath(filePath),
        `is missing a "key" field. Skipping prune for this file.`,
      ],
      { level: 'warn' }
    );
    return;
  }

  if (pruneContext.dictionariesWithEdgeCases.has(dictionaryKey)) return;

  let modified = false;

  if (shouldPurge) {
    const purgeResult = purgeCompiledDictionary(
      parsedDict,
      dictionaryKind,
      pruneContext
    );

    if (purgeResult.status === 'unrecognised') {
      logger(
        [
          `Unrecognised content structure in dictionary`,
          colorizeKey(dictionaryKey),
          `(file:`,
          `${formatPath(filePath)}).`,
          `Skipping prune for this dictionary.`,
        ],
        { level: 'warn' }
      );
      return;
    }

    if (purgeResult.status === 'pruned') {
      const { removedFieldNames } = purgeResult;

      if (removedFieldNames.length > 0) {
        stats.prunedFieldsCountPerDictionary.set(
          dictionaryKey,
          removedFieldNames.length
        );

        if (!stats.loggedPrunedDictionaryKeys.has(dictionaryKey)) {
          stats.loggedPrunedDictionaryKeys.add(dictionaryKey);
          logger(
            [
              `Pruned`,
              colorizeNumber(removedFieldNames.length),
              `unused field${removedFieldNames.length === 1 ? '' : 's'} from`,
              `${colorizeKey(dictionaryKey)}:`,
              removedFieldNames
                .map((fieldName) => colorize(fieldName, ANSIColors.GREY_LIGHT))
                .join(', '),
            ],
            { isVerbose: true }
          );
        }
      }

      parsedDict = purgeResult.dictionary;
      modified = true;
    } else if (
      !pruneContext.dictionaryKeyToFieldUsageMap.has(dictionaryKey) &&
      pruneContext.hasUnparsableSourceFiles &&
      !stats.loggedIncompleteAnalysisKeys.has(dictionaryKey)
    ) {
      // An unparsable source file might be the one referencing this key, so its
      // usage set cannot be trusted to be empty.
      stats.loggedIncompleteAnalysisKeys.add(dictionaryKey);
      logger(
        [
          `Skipping prune for dictionary`,
          colorizeKey(dictionaryKey),
          `: analysis is incomplete due to earlier source-file parse failures.`,
        ],
        { level: 'warn' }
      );
    }
  }

  if (shouldMinify) {
    const fieldRenameMap =
      pruneContext.dictionaryKeyToFieldRenameMap.get(dictionaryKey);
    if (fieldRenameMap && fieldRenameMap.size > 0) {
      parsedDict = renameCompiledDictionary(
        parsedDict as Record<string, unknown>,
        fieldRenameMap
      ) as CompiledDictionaryJson;
      modified = true;
    }
  }

  if (!modified) return;

  // Minified output ships only what the runtime reads: the group dimensions of
  // a qualified dictionary and the metadata (`{ metadataOnly: true }`) stay.
  // `importMode` stays in the merged dictionary only: a build reusing it (the
  // prepare step is cached for 30 seconds) reads the mode from there.
  const outputDict = shouldMinify
    ? {
        key: parsedDict.key,
        ...(parsedDict.qualifierTypes !== undefined && {
          qualifierTypes: parsedDict.qualifierTypes,
        }),
        ...(dictionaryKind !== 'dynamic' &&
          parsedDict.importMode !== undefined && {
            importMode: parsedDict.importMode,
          }),
        content: parsedDict.content,
        ...(parsedDict.metadata !== undefined && {
          metadata: parsedDict.metadata,
        }),
        ...(dictionaryKind === 'dynamic' && { locale: parsedDict.locale }),
        // Compared with the live revision to load only changed dictionaries
        ...(parsedDict.revision !== undefined && {
          revision: parsedDict.revision,
        }),
      }
    : parsedDict;

  try {
    writeFileSync(filePath, JSON.stringify(outputDict), 'utf-8');
  } catch {
    // Write failure – leave file unchanged.
  }
};

const processAllDictionaryFiles = (
  dictionariesDir: string,
  dynamicDictionariesDir: string,
  pruneContext: PruneContext,
  shouldPurge: boolean,
  shouldMinify: boolean,
  logger: PurgeLogger
): void => {
  const stats: PurgeStats = {
    prunedFieldsCountPerDictionary: new Map(),
    loggedPrunedDictionaryKeys: new Set(),
    loggedIncompleteAnalysisKeys: new Set(),
  };

  if (existsSync(dictionariesDir)) {
    for (const entry of readdirSync(dictionariesDir)) {
      if (!entry.endsWith('.json')) continue;
      processDictionaryFile(
        join(dictionariesDir, entry),
        'static',
        pruneContext,
        shouldPurge,
        shouldMinify,
        logger,
        stats
      );
    }
  }

  // Per-locale chunks: `json/<key>/<locale>.json`, and for a collection or a
  // variant `json/<key>/<…entry segments>/<locale>.json`.
  const dynamicJsonDir = join(
    dynamicDictionariesDir,
    DYNAMIC_DICTIONARIES_JSON_SUBDIR
  );

  if (existsSync(dynamicJsonDir)) {
    let relativeFilePaths: string[] = [];
    try {
      relativeFilePaths = readdirSync(dynamicJsonDir, {
        recursive: true,
        encoding: 'utf8',
      });
    } catch {
      // Unreadable directory – skip.
    }

    for (const relativeFilePath of relativeFilePaths) {
      if (!relativeFilePath.endsWith('.json')) continue;
      processDictionaryFile(
        join(dynamicJsonDir, relativeFilePath),
        'dynamic',
        pruneContext,
        shouldPurge,
        shouldMinify,
        logger,
        stats
      );
    }
  }

  const totalPrunedFieldsCount = [
    ...stats.prunedFieldsCountPerDictionary.values(),
  ].reduce((total, count) => total + count, 0);
  const totalPrunedDictionariesCount =
    stats.prunedFieldsCountPerDictionary.size;

  if (totalPrunedFieldsCount > 0) {
    logger([
      `Pruned`,
      colorizeNumber(totalPrunedFieldsCount),
      `unused field${totalPrunedFieldsCount === 1 ? '' : 's'} across`,
      colorizeNumber(totalPrunedDictionariesCount),
      `dictionar${totalPrunedDictionariesCount === 1 ? 'y' : 'ies'}.`,
    ]);
  }
};

// ── Reporting helpers ─────────────────────────────────────────────────────────

/**
 * Explains the one step the visual editor stands down: renaming the content
 * fields would break the `keyPath` the editor resolves its edits with. Purge
 * and the rest of the minification still run.
 */
const logFieldRenameDisabled = (
  logger: PurgeLogger,
  reason: 'editor.enabled' | 'liveContent.enabled'
): void =>
  logger([
    'Dictionary field renaming is',
    colorize('disabled', ANSIColors.GREY_DARK),
    'because',
    colorize(reason, ANSIColors.BLUE),
    'is',
    colorize('true', ANSIColors.GREY_DARK),
    colorize(
      reason === 'editor.enabled'
        ? '— the editor needs complete keys'
        : '— live content keeps its field names',
      ANSIColors.GREY
    ),
  ]);

/**
 * Reports the dictionaries whose consumption could not be tracked statically,
 * with the source files responsible — those keep their full content.
 */
export const logUntrackedBindings = (
  logger: PurgeLogger,
  pruneContext: PruneContext,
  dictionaryFieldNames?: DictionaryFieldNames
): void => {
  for (const [
    dictionaryKey,
    sourceFilePaths,
  ] of pruneContext.dictionaryKeysWithUntrackedBindings) {
    // Reading the entire value is expected when there are no fields to prune.
    if (dictionaryFieldNames?.get(dictionaryKey)?.size === 0) continue;

    logger(
      [
        `Dictionary`,
        colorizeKey(dictionaryKey),
        `cannot be purged or minified.`,
        `\n    Static analysis could not determine which fields these files use.`,
        ...sourceFilePaths.map(
          (filePath) => `\n      - ${formatPath(filePath)}`
        ),
      ],
      { level: 'warn' }
    );
  }
};

/**
 * Analyses every component file and records, into `pruneContext`, the fields
 * each dictionary is read with (Phase 1 of {@link runIntlayerPurgePipeline}).
 *
 * Reads the source files only: the compiled dictionaries are left untouched,
 * for bundlers that prune each dictionary as it is loaded (see
 * {@link purgeCompiledDictionary}). Warns about the dictionaries the analysis
 * could not follow.
 */
export const analyzeProjectFieldUsage = (
  options: Pick<
    PurgePluginOptions,
    | 'componentFilesList'
    | 'nestedDictionaryReferences'
    | 'dictionaryFieldNames'
    | 'collectionDictionaryKeys'
    | 'compatCallers'
    | 'logConfig'
  >,
  pruneContext: PruneContext = createPruneContext(),
  logger: PurgeLogger = getAppLogger(options.logConfig)
): PruneContext => {
  const {
    componentFilesList,
    nestedDictionaryReferences,
    dictionaryFieldNames,
    collectionDictionaryKeys,
    compatCallers,
  } = options;

  // Phase 1: Synchronously analyse all component source files.
  for (const sourceFilePath of componentFilesList) {
    if (!SOURCE_FILE_REGEX.test(sourceFilePath)) continue;
    analyzeSourceFileSync(sourceFilePath, pruneContext, compatCallers);
  }

  // Phase 1.2: SFC bindings whose reads sit in the template (Vue `.value`,
  // Svelte `$`, Astro) are not followed here: keep all their fields.
  for (const bindings of pruneContext.pendingFrameworkAnalysis.values()) {
    for (const { dictionaryKey } of bindings) {
      recordFieldUsage(pruneContext, dictionaryKey, 'all');
      pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
    }
  }

  // Phase 1.5: Keep `nest()` targets resolvable — must run before the rename
  // maps are built so nest targets are excluded from field renaming.
  if (nestedDictionaryReferences) {
    preserveNestedDictionaryFields(pruneContext, nestedDictionaryReferences);
  }

  // Phase 1.55: Keep fields compat keys may reach through a fallback
  // namespace — also before the rename maps, which must skip them.
  if (compatCallers?.length && dictionaryFieldNames) {
    preserveFallbackNamespaceFields(pruneContext, dictionaryFieldNames);
  }

  // Phase 1.57: Keep every field of a collection read as a list.
  if (collectionDictionaryKeys) {
    preserveCollectionListReads(pruneContext, collectionDictionaryKeys);
  }

  // Phase 1.6: Warn about the dictionaries the analysis could not follow.
  logUntrackedBindings(logger, pruneContext, dictionaryFieldNames);

  return pruneContext;
};

// ── Main initialisation ───────────────────────────────────────────────────────

/**
 * Runs the full purge/minify pipeline for the given options, using a
 * module-level cache so the work happens at most once per process per
 * unique `baseDir`.
 *
 * Exported so bundler integrations that do not go through Babel can drive the
 * same pipeline. The Next.js integration is the main consumer: its SWC plugin
 * runs as a per-file Wasm transform with no filesystem access, so the analysis
 * and the dictionary rewrite happen here, in Node, and only the resulting
 * field-rename tables (see {@link serializeFieldRenameMap}) are forwarded to
 * the plugin.
 *
 * **This performs file I/O**: it reads every source file listed in
 * `componentFilesList` and overwrites the compiled dictionary JSON files
 * in-place. Call it at most once per build, after the dictionaries have been
 * built.
 */
export const runIntlayerPurgePipeline = (
  options: PurgePluginOptions
): PruneContext => {
  const {
    baseDir,
    purge,
    minify,
    optimize,
    editorEnabled,
    liveSyncEnabled,
    dictionariesDir,
    dynamicDictionariesDir,
    dictionaryKeyToImportModeMap,
    logConfig,
  } = options;

  const cachedContext = _pruneContextCache.get(baseDir);
  if (cachedContext) return cachedContext;

  const pruneContext = createPruneContext();
  _pruneContextCache.set(baseDir, pruneContext);

  const logger = getAppLogger(logConfig);

  const shouldPurge = Boolean(purge);
  const shouldMinify = Boolean(minify);

  // Field renaming rewrites the content keys the interpreter walks, so the
  // `keyPath` reported to the visual editor would no longer resolve against
  // the unmerged dictionaries it edits. Purging is keyPath-neutral: a purged
  // field is one no source file reads, so it is never rendered either.
  // Live sync serves content with the original field names.
  const isFieldRenameEnabled =
    shouldMinify && !editorEnabled && !liveSyncEnabled;

  if (minify && (editorEnabled || liveSyncEnabled)) {
    logFieldRenameDisabled(
      logger,
      editorEnabled ? 'editor.enabled' : 'liveContent.enabled'
    );
  }

  if ((!shouldPurge && !shouldMinify) || optimize === false)
    return pruneContext;

  analyzeProjectFieldUsage(options, pruneContext, logger);

  // Phase 2: Build field-rename maps (minify only, editor disabled only).
  if (isFieldRenameEnabled) {
    buildRenameMapsSynchronously(
      dictionariesDir,
      dynamicDictionariesDir,
      dictionaryKeyToImportModeMap,
      pruneContext,
      logger
    );
  }

  // Phase 3: Write pruned / minified dictionary JSON files to disk.
  processAllDictionaryFiles(
    dictionariesDir,
    dynamicDictionariesDir,
    pruneContext,
    shouldPurge,
    shouldMinify,
    logger
  );

  return pruneContext;
};

// ── Babel plugin ──────────────────────────────────────────────────────────────

/**
 * Babel plugin that analyses all project source files and rewrites compiled
 * dictionary JSON files in-place to remove unused content fields
 * (`build.purge`) and/or rename them to short alphabetic aliases
 * (`build.minify`).
 *
 * All option values must be pre-resolved via {@link getPurgePluginOptions}
 * before being passed here — the plugin does not load the intlayer
 * configuration itself.
 *
 * This plugin performs **file I/O as a side effect**: on the very first Babel
 * transform in a given Node.js process it synchronously scans the component
 * files listed in `options.componentFilesList`, builds field-usage data, and
 * writes the processed dictionaries to disk.  Subsequent transforms are
 * no-ops.
 *
 * Source-code field renames (rewriting `content.title` → `content.a`) are
 * handled by the companion {@link intlayerMinifyBabelPlugin}.
 *
 * @example
 * ```js
 * // babel.config.js
 * const {
 *   intlayerPurgeBabelPlugin,
 *   intlayerMinifyBabelPlugin,
 *   intlayerOptimizeBabelPlugin,
 *   getPurgePluginOptions,
 *   getMinifyPluginOptions,
 *   getOptimizePluginOptions,
 * } = require("@intlayer/babel");
 *
 * module.exports = {
 *   presets: ["next/babel"],
 *   plugins: [
 *     [intlayerPurgeBabelPlugin,    getPurgePluginOptions()],
 *     [intlayerMinifyBabelPlugin,   getMinifyPluginOptions()],
 *     [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
 *   ],
 * };
 * ```
 *
 * @remarks
 * - Intended for **production builds** only.  Dictionary JSON files are
 *   overwritten in-place; running `intlayer build` afterwards restores the
 *   originals.
 * - The plugin is a no-op when `optimize` is `false`.
 * - When `editorEnabled` is `true`, purge and minify still run but field
 *   renaming is skipped, so the `keyPath` the visual editor receives keeps
 *   matching the unmerged dictionaries it edits.
 */
export const intlayerPurgeBabelPlugin = (_babel: {
  types: typeof BabelTypes;
}): PluginObject => ({
  name: 'intlayer-purge',

  pre(this: PluginPass) {
    runIntlayerPurgePipeline(this.opts as PurgePluginOptions);
  },

  visitor: {
    // No AST transforms: all work is done as a side effect in pre().
  },
});
