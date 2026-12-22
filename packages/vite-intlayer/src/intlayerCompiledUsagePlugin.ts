import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { basename, join, relative } from 'node:path';
import {
  analyzeFieldUsageInFile,
  buildNestedRenameMapFromDictionary,
  type CallerDescriptor,
  type CompilerRenameVetoReason,
  createPruneContext,
  extractDictionaryKey,
  getModuleScopeDictionaryKey,
  getNestedRenameEntryAtPath,
  mergeDictionaryAnalysis,
  type NestedRenameMap,
  type PruneContext,
  recordFieldUsage,
  SOURCE_FILE_REGEX,
  sealDictionaryUsage,
} from '@intlayer/babel';
import * as ANSIColors from '@intlayer/config/colors';
import {
  DYNAMIC_DICTIONARIES_JSON_SUBDIR,
  IMPORT_MODE,
} from '@intlayer/config/defaultValues';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import { getComponentRule, isCatalogRule } from '@intlayer/engine/contentRules';
import { buildExtractableFilesList, formatPath } from '@intlayer/engine/utils';
import { getDictionaries } from '@intlayer/entry';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from 'vite';

type AppLogger = ReturnType<typeof getAppLogger>;

type ImportMode = 'static' | 'dynamic' | 'fetch';

/** Script sources the Babel usage analyser reads as a whole (no SFC blocks). */
const SCRIPT_SOURCE_REGEX = /\.(?:[cm]?[jt]sx?)$/;

/** Quoted identifiers that may name a dictionary key in a source file. */
const QUOTED_LITERAL_REGEX = /(['"`])([\w.:@/-]+)\1/g;

/**
 * Whether dictionaries extracted by the compiler only exist in memory, so the
 * `buildStart` scan of the sources on disk cannot see the calls reading them.
 */
export const isCompilerExtractingInMemory = (
  intlayerConfig: IntlayerConfig
): boolean =>
  Boolean(
    intlayerConfig.compiler?.enabled && !intlayerConfig.compiler?.saveComponents
  );

/** Collects the quoted literals of a source, to spot dictionary key mentions. */
export const collectQuotedLiterals = (sourceCode: string): Set<string> => {
  const literals = new Set<string>();

  for (const match of sourceCode.matchAll(QUOTED_LITERAL_REGEX)) {
    const literal = match[2];
    if (literal) literals.add(literal);
  }

  return literals;
};

/** Reads every `<key>.json` of a directory; an unreadable file is skipped. */
const readJsonFilesByKey = <Value>(directory: string): Map<string, Value> => {
  const valuesByKey = new Map<string, Value>();
  if (!existsSync(directory)) return valuesByKey;

  for (const fileName of readdirSync(directory)) {
    if (!fileName.endsWith('.json')) continue;

    try {
      valuesByKey.set(
        basename(fileName, '.json'),
        JSON.parse(readFileSync(join(directory, fileName), 'utf-8')) as Value
      );
    } catch {
      // Being rewritten or malformed: the key is simply not tracked.
    }
  }

  return valuesByKey;
};

/**
 * Reads the declarations carrying `componentFilePath`, fresh from disk.
 *
 * A production build without the editor writes no unmerged dictionaries, so
 * the merged ones stand in. The compiler gives each key a single owning
 * component, so the merged `componentFilePath` loses no owner.
 *
 * Read from the files rather than `getDictionaries`, whose `require` cache
 * still holds the entry loaded before `prepareIntlayer` rebuilt it.
 */
export const readCompilerDeclarations = (
  intlayerConfig: IntlayerConfig
): Record<string, Dictionary[]> => {
  const unmergedByKey = readJsonFilesByKey<Dictionary[]>(
    intlayerConfig.system.unmergedDictionariesDir
  );
  const mergedByKey = readJsonFilesByKey<Dictionary>(
    intlayerConfig.system.dictionariesDir
  );

  const declarationsByKey: Record<string, Dictionary[]> = {};

  for (const [dictionaryKey, mergedDictionary] of mergedByKey) {
    declarationsByKey[dictionaryKey] = unmergedByKey.get(dictionaryKey) ?? [
      mergedDictionary,
    ];
  }

  for (const [dictionaryKey, declarations] of unmergedByKey) {
    declarationsByKey[dictionaryKey] ??= declarations;
  }

  return declarationsByKey;
};

/** Keys read by the `useIntlayer` / `getIntlayer` calls of a source. */
const READER_KEY_REGEX =
  /\b(?:useIntlayer|getIntlayer)\(\s*(['"`])([^'"`]+)\1/g;

/**
 * Components the compiler may extract to a message file (JSON, PO…), as
 * declarations of the keys it would write to.
 *
 * A message file holds no `componentFilePath`, so without this a key shared
 * with hand-written messages (`home.title` next to an extracted `home.ada`)
 * would be pruned from the hand-written reads alone. Each extractable source
 * matching a catalog rule claims its component key, the module-scope one, and
 * the keys it already reads.
 */
export const readCatalogComponentOwners = (
  intlayerConfig: IntlayerConfig
): Record<string, Dictionary[]> => {
  const { baseDir } = intlayerConfig.system;
  const declarationsByKey: Record<string, Dictionary[]> = {};

  for (const filePath of buildExtractableFilesList(intlayerConfig)) {
    if (!isCatalogRule(getComponentRule(filePath, intlayerConfig))) continue;

    let sourceCode: string;
    try {
      sourceCode = readFileSync(filePath, 'utf-8');
    } catch {
      continue;
    }

    const componentKey = extractDictionaryKey(
      filePath,
      sourceCode,
      intlayerConfig
    );
    const dictionaryKeys = new Set([
      componentKey,
      getModuleScopeDictionaryKey(componentKey),
      ...[...sourceCode.matchAll(READER_KEY_REGEX)].map((match) => match[2]!),
    ]);
    const componentFilePath = normalizePath(relative(baseDir, filePath));

    for (const dictionaryKey of dictionaryKeys) {
      (declarationsByKey[dictionaryKey] ??= []).push({
        key: dictionaryKey,
        content: {},
        componentFilePath,
      });
    }
  }

  return declarationsByKey;
};

/**
 * Merges declaration lists keyed by dictionary key, without mutating them.
 */
export const mergeDeclarationsByKey = (
  ...declarationLists: Record<string, Dictionary[]>[]
): Record<string, Dictionary[]> => {
  const mergedByKey: Record<string, Dictionary[]> = {};

  for (const declarationsByKey of declarationLists) {
    for (const [dictionaryKey, declarations] of Object.entries(
      declarationsByKey
    )) {
      mergedByKey[dictionaryKey] = [
        ...(mergedByKey[dictionaryKey] ?? []),
        ...declarations,
      ];
    }
  }

  return mergedByKey;
};

/**
 * Registers the dictionaries the compiler owns, read from their
 * `componentFilePath`, in `pruneContext.compilerDictionaryUsage`.
 *
 * A dictionary only gets a rename map when its usage can be fully known before
 * its owner is renamed: a single owner and no other source naming the key.
 * Several owners, or another consumer, leave the fields unrenamed (pruning
 * still applies once every owner has been analysed). An owner the analyser
 * cannot read as a whole (Vue / Svelte / Astro) keeps every field.
 *
 * @param declarationsByKey - Declarations per key, see
 *                            {@link readCompilerDeclarations}.
 * @param quotedLiteralsBySource - Quoted literals of every source calling an
 *                                 Intlayer reader, read during `buildStart`.
 */
export const registerCompilerDictionaryOwners = (
  pruneContext: PruneContext,
  declarationsByKey: Record<string, Dictionary[]>,
  quotedLiteralsBySource: ReadonlyMap<string, ReadonlySet<string>>,
  baseDir: string
): void => {
  const { ownersByDictionaryKey, ownedKeysBySource, renameVetoReasons } =
    pruneContext.compilerDictionaryUsage;

  /** Records why a key keeps its names; the first reason found wins. */
  const vetoRename = (
    dictionaryKey: string,
    reason: CompilerRenameVetoReason
  ): void => {
    pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
    if (!renameVetoReasons.has(dictionaryKey)) {
      renameVetoReasons.set(dictionaryKey, reason);
    }
  };

  for (const [dictionaryKey, declarations] of Object.entries(
    declarationsByKey
  )) {
    const owners = new Set<string>();

    for (const declaration of declarations) {
      if (!declaration.componentFilePath) continue;

      const ownerPath = normalizePath(
        join(baseDir, declaration.componentFilePath)
      );
      // A stale owner would never be transformed, holding the key back.
      if (existsSync(ownerPath)) owners.add(ownerPath);
    }

    if (owners.size === 0) continue;

    ownersByDictionaryKey.set(dictionaryKey, owners);

    for (const owner of owners) {
      const ownedKeys = ownedKeysBySource.get(owner) ?? new Set<string>();
      ownedKeys.add(dictionaryKey);
      ownedKeysBySource.set(owner, ownedKeys);
    }

    const hasUnreadableOwner = [...owners].some(
      (owner) => !SCRIPT_SOURCE_REGEX.test(owner)
    );

    if (hasUnreadableOwner) {
      recordFieldUsage(pruneContext, dictionaryKey, 'all');
      vetoRename(dictionaryKey, 'sfc-owner');
      continue;
    }

    if (owners.size > 1) vetoRename(dictionaryKey, 'multiple-owners');
  }

  for (const [sourcePath, quotedLiterals] of quotedLiteralsBySource) {
    for (const literal of quotedLiterals) {
      const owners = ownersByDictionaryKey.get(literal);

      if (owners && !owners.has(sourcePath)) {
        vetoRename(literal, 'named-elsewhere');
      }
    }
  }
};

/** Inputs shared by every field-rename map resolution. */
export type FieldRenameOptions = {
  pruneContext: PruneContext;
  dictionariesDir: string;
  dynamicDictionariesDir: string;
  importModeByDictionaryKey: Record<string, ImportMode>;
  logger: AppLogger;
};

/** A resolved rename map, flagged when opaque fields kept their children. */
export type FieldRenameResolution = {
  renameMap: NestedRenameMap;
  isPartiallyMinified: boolean;
};

/** Reads a compiled dictionary: static JSON first, then a dynamic locale. */
const readCompiledDictionary = async (
  dictionaryKey: string,
  dictionariesDir: string,
  dynamicDictionariesDir: string
): Promise<unknown> => {
  try {
    return JSON.parse(
      await readFile(join(dictionariesDir, `${dictionaryKey}.json`), 'utf-8')
    );
  } catch {
    try {
      const dynamicDir = join(
        dynamicDictionariesDir,
        DYNAMIC_DICTIONARIES_JSON_SUBDIR,
        dictionaryKey
      );
      const localeFiles = await readdir(dynamicDir);
      const firstJsonFile = localeFiles.find((fileName) =>
        fileName.endsWith('.json')
      );
      if (!firstJsonFile) return null;

      return JSON.parse(
        await readFile(join(dynamicDir, firstJsonFile), 'utf-8')
      );
    } catch {
      return null; // not readable – no rename for this key
    }
  }
};

/**
 * Builds the field-rename map of one dictionary, or `null` when it must keep
 * its field names (usage unknown, fetch mode, SFC indirection, no content).
 *
 * The map covers every user-defined field, sorted, so each consumer and each
 * locale JSON get the same short names whichever subset they read.
 */
export const resolveFieldRenameMap = async (
  dictionaryKey: string,
  options: FieldRenameOptions
): Promise<FieldRenameResolution | null> => {
  const {
    pruneContext,
    dictionariesDir,
    dynamicDictionariesDir,
    importModeByDictionaryKey,
    logger,
  } = options;

  const fieldUsage =
    pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey);
  if (!fieldUsage || fieldUsage === 'all') return null;

  // Served by a remote API under the original names.
  if (importModeByDictionaryKey[dictionaryKey] === 'fetch') return null;

  if (pruneContext.dictionariesSkippingFieldRename.has(dictionaryKey)) {
    return null;
  }

  const renameMap = buildNestedRenameMapFromDictionary(
    await readCompiledDictionary(
      dictionaryKey,
      dictionariesDir,
      dynamicDictionariesDir
    )
  );
  if (!renameMap || renameMap.size === 0) return null;

  // Children of a value passed on as a whole keep their names.
  const opaqueFieldMap =
    pruneContext.dictionaryKeysWithOpaqueFields.get(dictionaryKey);
  const dangerousOccurrences = [...(opaqueFieldMap?.values() ?? [])].filter(
    (occurrence) =>
      (getNestedRenameEntryAtPath(renameMap, occurrence.fieldPath)?.children
        .size ?? 0) > 0
  );

  if (dangerousOccurrences.length > 0) {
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
      const entry = getNestedRenameEntryAtPath(renameMap, occurrence.fieldPath);
      if (entry) entry.children = new Map();
    }
  }

  return { renameMap, isPartiallyMinified: dangerousOccurrences.length > 0 };
};

/** The part of a Rollup / Rolldown plugin context used to force a transform. */
export type ModuleLoader = {
  load?: (options: { id: string }) => Promise<unknown>;
};

/**
 * Settles the usage of a dictionary before one of its JSON files is pruned or
 * renamed.
 *
 * An owner is analysed while it is transformed, and its dictionary is only
 * imported by the code that transform emits, so the owner usually comes first.
 * An owner not transformed yet (another path imported the JSON, or the owner
 * is outside the graph) is loaded explicitly; whatever is still unknown after
 * that keeps every field under its original name. Either way the decision is
 * then frozen, so every locale JSON and every consumer agree.
 */
export const settleCompilerDictionaryUsage = async (
  moduleLoader: ModuleLoader | undefined,
  pruneContext: PruneContext,
  dictionaryKey: string
): Promise<void> => {
  const { ownersByDictionaryKey, analyzedOwners, sealedDictionaryKeys } =
    pruneContext.compilerDictionaryUsage;

  if (sealedDictionaryKeys.has(dictionaryKey)) return;

  const owners = ownersByDictionaryKey.get(dictionaryKey);
  const pendingOwners = [...(owners ?? [])].filter(
    (owner) => !analyzedOwners.has(owner)
  );

  if (pendingOwners.length > 0 && typeof moduleLoader?.load === 'function') {
    const load = moduleLoader.load.bind(moduleLoader);
    await Promise.all(
      pendingOwners.map((owner) => load({ id: owner }).catch(() => undefined))
    );
  }

  sealDictionaryUsage(pruneContext, dictionaryKey);
};

/**
 * Analyses the compiled code of the sources owning compiler dictionaries.
 *
 * Registered right after the compiler, so it reads the `useIntlayer` calls the
 * compiler injected before any other plugin (React Compiler, JSX transform)
 * reshapes them. Only the keys a source owns are merged: hand-written
 * dictionaries keep the decision taken from the disk scan.
 *
 * A single-owner dictionary gets its rename map here, before the owner reaches
 * the optimize transform that renames its accesses and before its JSON is
 * imported.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 * @param pruneContext   - State shared with the optimize, prune and minify
 *                         plugins.
 * @param compatCallers  - Compat-adapter callers to analyse as well.
 */
export const intlayerCompiledUsage = (
  intlayerConfig: IntlayerConfig,
  pruneContext: PruneContext,
  compatCallers?: CallerDescriptor[]
): Plugin => {
  const { optimize, purge, minify } = intlayerConfig.build;
  const isFieldRenameEnabled =
    !intlayerConfig.editor.enabled &&
    !intlayerConfig.liveContent.enabled &&
    !!minify;
  const logger = getAppLogger(intlayerConfig);

  let renameOptions: FieldRenameOptions | undefined;

  /** Built on first use: the import modes need the dictionaries on disk. */
  const getRenameOptions = (): FieldRenameOptions => {
    if (renameOptions) return renameOptions;

    const configuredImportMode =
      intlayerConfig.dictionary?.importMode ?? IMPORT_MODE;
    const importModeByDictionaryKey: Record<string, ImportMode> = {};

    for (const dictionary of Object.values(
      getDictionaries(intlayerConfig)
    ) as Dictionary[]) {
      importModeByDictionaryKey[dictionary.key] =
        dictionary.importMode ?? configuredImportMode;
    }

    renameOptions = {
      pruneContext,
      dictionariesDir: intlayerConfig.system.dictionariesDir,
      dynamicDictionariesDir: intlayerConfig.system.dynamicDictionariesDir,
      importModeByDictionaryKey,
      logger,
    };

    return renameOptions;
  };

  const dictionaryDirectories = [
    intlayerConfig.system.dictionariesDir,
    intlayerConfig.system.dynamicDictionariesDir,
    intlayerConfig.system.fetchDictionariesDir,
  ].map(normalizePath);

  const {
    ownedKeysBySource,
    analyzedOwners,
    sealedDictionaryKeys,
    ownersByDictionaryKey,
    renameVetoReasons,
  } = pruneContext.compilerDictionaryUsage;

  /** Rename maps can be decided once every owner of the key is analysed. */
  const decideRenameMap = async (
    dictionaryKey: string,
    sourcePath: string
  ): Promise<void> => {
    if (!isFieldRenameEnabled) return;

    const owners = ownersByDictionaryKey.get(dictionaryKey);
    const isLastOwner = [...(owners ?? [])].every(
      (owner) => owner === sourcePath || analyzedOwners.has(owner)
    );
    if (!isLastOwner) return;

    const resolution = await resolveFieldRenameMap(
      dictionaryKey,
      getRenameOptions()
    );

    if (!resolution) {
      if (!renameVetoReasons.has(dictionaryKey)) {
        renameVetoReasons.set(
          dictionaryKey,
          pruneContext.dictionaryKeyToFieldUsageMap.get(dictionaryKey) === 'all'
            ? 'untracked-usage'
            : 'not-renamable'
        );
      }
      return;
    }

    // A JSON transformed meanwhile froze the key without a rename map.
    if (sealedDictionaryKeys.has(dictionaryKey)) return;

    pruneContext.dictionaryKeyToFieldRenameMap.set(
      dictionaryKey,
      resolution.renameMap
    );
  };

  return {
    name: 'vite-intlayer-compiled-usage-analyzer',
    enforce: 'pre',

    apply: (_viteConfig, env) => {
      const isBuildCommand = env.command === 'build';
      const isOptimizeActive =
        (optimize === undefined && isBuildCommand) || optimize === true;

      return (
        isBuildCommand &&
        isOptimizeActive &&
        (!!purge || !!minify) &&
        isCompilerExtractingInMemory(intlayerConfig)
      );
    },

    /** Verbose summary: how many compiler dictionaries were renamed, and why not. */
    buildEnd: () => {
      const trackedKeyCount = ownersByDictionaryKey.size;
      if (trackedKeyCount === 0) {
        logger(
          'No compiler dictionary owner found: compiler dictionaries keep their field names.',
          { isVerbose: true }
        );
        return;
      }

      const renamedKeyCount = [...ownersByDictionaryKey.keys()].filter(
        (dictionaryKey) =>
          pruneContext.dictionaryKeyToFieldRenameMap.has(dictionaryKey)
      ).length;

      const vetoCountByReason = new Map<CompilerRenameVetoReason, number>();
      for (const [dictionaryKey, reason] of renameVetoReasons) {
        if (!ownersByDictionaryKey.has(dictionaryKey)) continue;
        vetoCountByReason.set(reason, (vetoCountByReason.get(reason) ?? 0) + 1);
      }

      logger(
        [
          'Compiler dictionaries:',
          colorizeNumber(renamedKeyCount),
          'of',
          colorizeNumber(trackedKeyCount),
          'renamed,',
          colorizeNumber(analyzedOwners.size),
          'owners analysed.',
          ...[...vetoCountByReason].map(
            ([reason, count]) => `\n    Kept names (${reason}): ${count}`
          ),
        ],
        { isVerbose: true }
      );
    },

    /**
     * Reads a dictionary the compiler extends once its owners are compiled.
     * The JSON on disk may predate the extraction (a message file another
     * module imported first), and the compiler rewrites it meanwhile.
     */
    async load(moduleId) {
      const filePath = normalizePath(moduleId.split('?', 1)[0] ?? '');

      if (
        !filePath.endsWith('.json') ||
        !dictionaryDirectories.some((directory) =>
          filePath.startsWith(`${directory}/`)
        )
      ) {
        return null;
      }

      let dictionaryKey: unknown;
      try {
        dictionaryKey = JSON.parse(await readFile(filePath, 'utf-8')).key;
      } catch {
        return null;
      }

      if (
        typeof dictionaryKey !== 'string' ||
        !ownersByDictionaryKey.has(dictionaryKey)
      ) {
        return null;
      }

      await settleCompilerDictionaryUsage(this, pruneContext, dictionaryKey);

      return await readFile(filePath, 'utf-8');
    },

    transform: async (compiledCode, moduleId) => {
      // Virtual sub-modules (`?vue&type=script`, `\0` ids) are not owners.
      if (moduleId.includes('?') || moduleId.startsWith('\0')) return null;

      const sourcePath = normalizePath(moduleId);
      const ownedKeys = ownedKeysBySource.get(sourcePath);

      if (!ownedKeys || analyzedOwners.has(sourcePath)) return null;
      if (!SOURCE_FILE_REGEX.test(sourcePath)) return null;

      const scratchContext = createPruneContext();

      try {
        await analyzeFieldUsageInFile(
          sourcePath,
          compiledCode,
          scratchContext,
          compatCallers
        );
      } catch (parseError) {
        for (const dictionaryKey of ownedKeys) {
          recordFieldUsage(scratchContext, dictionaryKey, 'all');
          scratchContext.dictionariesSkippingFieldRename.add(dictionaryKey);
        }
        logger(
          [
            `Could not parse the compiled`,
            formatPath(sourcePath),
            `for field-usage analysis. Its dictionaries keep every field.`,
            parseError instanceof Error ? `(${parseError.message})` : '',
          ],
          { level: 'warn' }
        );
      }

      mergeDictionaryAnalysis(pruneContext, scratchContext, ownedKeys);

      // React Compiler memoizes `getIntlayer(…)` inside a component into a
      // cache slot; the rename pass, which runs after it, then misses the
      // accesses while the JSON would still be renamed.
      for (const dictionaryKey of ownedKeys) {
        if (
          !scratchContext.dictionariesReadByPlainCallsInComponents.has(
            dictionaryKey
          )
        ) {
          continue;
        }
        pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
        if (!renameVetoReasons.has(dictionaryKey)) {
          renameVetoReasons.set(dictionaryKey, 'plain-call-in-component');
        }
      }

      // Framework passes (Vue `.value`, Svelte `$`) never run on this path.
      for (const entries of scratchContext.pendingFrameworkAnalysis.values()) {
        for (const { dictionaryKey } of entries) {
          if (!ownedKeys.has(dictionaryKey)) continue;
          recordFieldUsage(pruneContext, dictionaryKey, 'all');
          pruneContext.dictionariesSkippingFieldRename.add(dictionaryKey);
        }
      }

      await Promise.all(
        [...ownedKeys].map((dictionaryKey) =>
          decideRenameMap(dictionaryKey, sourcePath)
        )
      );

      // Set last: a JSON waiting on this owner must see its rename map.
      analyzedOwners.add(sourcePath);

      return null;
    },
  };
};
