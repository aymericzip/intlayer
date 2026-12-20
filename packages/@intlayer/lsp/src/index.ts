#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  configurationFilesCandidates,
  getConfiguration,
  searchConfigurationFile,
} from '@intlayer/config/node';
import { clearAllCache, normalizePath } from '@intlayer/config/utils';
import { getUnmergedDictionaries } from '@intlayer/dictionaries-entry/unmerged';
import { buildComponentFilesList } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { TextDocument } from 'vscode-languageserver-textdocument';
import {
  type CompletionItem,
  CompletionItemKind,
  type CompletionParams,
  createConnection,
  type Diagnostic,
  DiagnosticSeverity,
  DiagnosticTag,
  DidChangeWatchedFilesNotification,
  type Hover,
  type HoverParams,
  type InitializeParams,
  type InitializeResult,
  type InlayHint,
  type InlayHintParams,
  Location,
  MarkupKind,
  Position,
  ProposedFeatures,
  Range,
  type ReferenceParams,
  TextDocumentSyncKind,
  TextDocuments,
} from 'vscode-languageserver/node';
import {
  buildCallerWithKeyPattern,
  buildKeyUsagePatterns,
  getCallerNamesAlternation,
} from './callers/patterns';
import {
  type CompilerDictionary,
  type CompilerTextField,
  collectCompilerTextFields,
  findCompilerTextAtOffset,
  findCompilerTextMatches,
  resolveComponentFilePath,
  toComponentFilePath,
} from './compilerTextUsage';
import {
  formatContentPreview,
  getValueFromPath,
  pickPreviewContent,
  resolveIntlayerNode,
} from './contentPreview';
import { findDictionaryKeyDeclaration } from './dictionaryKeyOccurrences';
import {
  formatDictionaryHover,
  formatFieldHover,
  formatFieldValue,
  getFieldByPath,
  getFieldsAtPath,
} from './dictionaryUtils';
import { extractScriptContent } from './extractScript';
import {
  analyzeCompilerTextFieldUsages,
  analyzeFileFieldUsages,
  collectContentFieldSpans,
  type FileFieldUsage,
  findUnreadContentFields,
} from './fieldUsage';
import { findFieldDeclaration } from './findFieldDeclaration';
import {
  escapeRegularExpression,
  findFieldRangesInFile,
  offsetToRange,
} from './findFieldInFile';
import { findKeyAtOffset } from './findKeyAtOffset';
import {
  findContentFieldAtOffset,
  findKeyInContentFile,
} from './findKeyInContentFile';
import { type OxcNode, parseText, walkAst } from './oxcUtils';
import {
  DICTIONARIES_NOT_BUILT_NOTIFICATION,
  type DictionariesNotBuiltParams,
  type IntlayerClientFeatures,
  type IntlayerInitializationOptions,
} from './protocol';
import {
  getFallbackNamespaceUsages,
  mayReadFallbackNamespaces,
  type ResolvedDictionaryTarget,
  resolveDictionaryTargets,
  type UsageTarget,
} from './resolveDictionaryTarget';
import { uriToPath } from './uriToPath';
import {
  collectMessageUsages,
  collectNamespaceReferences,
  findMessageUsageAtOffset,
  matchCallNamespace,
} from './usageAnalyzer';
import { collectValueHints } from './valueHints';

/** Transport flags understood by `createConnection` when read from argv. */
const TRANSPORT_FLAGS = ['--stdio', '--node-ipc', '--socket=', '--pipe='];

const hasTransportFlag = process.argv.some((argument) =>
  TRANSPORT_FLAGS.some((flag) => argument.startsWith(flag))
);

// Honour an explicit transport flag; otherwise default to stdio so clients
// launching the bare binary (e.g. Claude Code plugins) don't crash on start.
const connection = hasTransportFlag
  ? createConnection(ProposedFeatures.all)
  : createConnection(ProposedFeatures.all, process.stdin, process.stdout);

// Create a simple text document manager.
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

/**
 * Send a log line to the client's Output panel (View → Output → "Intlayer LSP").
 * Uses connection.console.log so it travels over the JSON-RPC channel and never
 * touches stdout (which is reserved for the LSP protocol).
 */
const log = (message: string): void =>
  connection.console.log(`[Intlayer LSP] ${message}`);

let workspaceRoot: string | null | undefined;

/**
 * Features the client implements itself (the VS Code extension declares them
 * in `initializationOptions`). Empty for every other editor.
 */
let clientFeatures: IntlayerClientFeatures = {};

/** Whether the client accepts file watchers registered by the server. */
let canRegisterFileWatchers = false;

/** Whether the client re-requests inlay hints when asked to. */
let canRefreshInlayHints = false;

/** Single-file components, whose scripts are analysed apart from templates. */
const SINGLE_FILE_COMPONENT_EXTENSIONS = new Set(['.vue', '.svelte', '.astro']);

/**
 * Text the analyzers can parse: single-file components keep their scripts
 * only (templates blanked, offsets unchanged).
 *
 * @returns `null` for a single-file component the client analyses itself.
 */
const getAnalyzableText = (uri: string, text: string): string | null => {
  const extension = extname(uriToPath(uri)).toLowerCase();

  if (!SINGLE_FILE_COMPONENT_EXTENSIONS.has(extension)) return text;

  return clientFeatures.singleFileComponents
    ? null
    : extractScriptContent(text, extension);
};

/**
 * Files whose changes invalidate the caches: content declarations,
 * configuration, env and package.json files, and built dictionaries.
 */
const INVALIDATING_FILE_GLOBS = [
  '**/*.content.*',
  `**/{${[
    ...configurationFilesCandidates,
    '.env',
    '.env.*',
    'package.json',
  ].join(',')}}`,
  '**/.intlayer/unmerged_dictionary/*.json',
];

type WorkspaceConfig = Pick<
  IntlayerConfig,
  'system' | 'build' | 'content' | 'compiler' | 'internationalization'
>;

/**
 * Resolve (and cache) the Intlayer configuration for the current workspace.
 * The LSP process cwd is not the project root, so we must resolve the config
 * from `workspaceRoot` to get the right `system`/`build`/`content` paths.
 */
const projectConfigs = new Map<string, WorkspaceConfig>();

type DictionariesCache = {
  dictionaries: ReturnType<typeof getUnmergedDictionaries>;
  cachedAt: number;
};
const projectDictionaries = new Map<string, DictionariesCache>();
const DICTIONARY_CACHE_TTL_MS = 5_000;

type SourceFilesCache = {
  files: string[];
  cachedAt: number;
};
const projectSourceFiles = new Map<string, SourceFilesCache>();
const SOURCE_FILES_CACHE_TTL_MS = 30_000;

type DictionaryUsagesCache = {
  usages: FileFieldUsage[];
  cachedAt: number;
};
/** Field usages per `${baseDir}:${dictionaryKey}`: a scan reads every source. */
const dictionaryUsages = new Map<string, DictionaryUsagesCache>();
const DICTIONARY_USAGES_CACHE_TTL_MS = 5_000;

/**
 * Directory of the file → directory holding the closest intlayer config.
 * Populated lazily by `getProjectRoot`.
 */
const projectRoots = new Map<string, string>();

/**
 * Project roots already reported to the client as having no built dictionary.
 * Keeps the notification to one per project instead of one per open document;
 * cleared on invalidation so a later regression is reported again.
 */
const buildRequestedProjects = new Set<string>();

const invalidateConfigCaches = () => {
  // `getConfiguration` memoizes by options: without this a changed
  // configuration file would keep resolving to its previous evaluation.
  clearAllCache();
  projectConfigs.clear();
  projectDictionaries.clear();
  projectRoots.clear();
  buildRequestedProjects.clear();

  projectSourceFiles.clear();
  dictionaryUsages.clear();
};

/**
 * Resolve the project root for a file — the directory that holds the closest
 * intlayer config file.
 *
 * `getConfiguration({ baseDir })` treats `baseDir` as the project root and
 * derives every `system.*` path from it, so passing the file's own directory
 * would resolve `.intlayer/` next to the file (e.g. `src/.intlayer/…`) instead
 * of at the project root — leaving every dictionary lookup empty.
 */
const getProjectRoot = (fileDirectory: string): string => {
  const cached = projectRoots.get(fileDirectory);

  if (cached !== undefined) return cached;

  const { configurationFilePath } = searchConfigurationFile(fileDirectory);
  const root = configurationFilePath
    ? dirname(configurationFilePath)
    : (workspaceRoot ?? fileDirectory);

  projectRoots.set(fileDirectory, root);
  return root;
};

const getProjectConfig = (absolutePath: string): WorkspaceConfig | null => {
  try {
    // Find the closest intlayer config relative to the file.
    const baseDir = getProjectRoot(dirname(absolutePath));
    const { system, build, content, compiler, internationalization } =
      getConfiguration({ baseDir });
    const cacheKey = system.baseDir;

    if (!projectConfigs.has(cacheKey)) {
      projectConfigs.set(cacheKey, {
        system,
        build,
        content,
        compiler,
        internationalization,
      });
      log(
        `getProjectConfig — OK baseDir=${system.baseDir} unmergedDictionariesDir=${system.unmergedDictionariesDir}`
      );
    }
    return projectConfigs.get(cacheKey)!;
  } catch (error) {
    log(`getProjectConfig — FAILED: ${error}`);
    return null;
  }
};

const getUnmergedDictionariesCached = (
  config: WorkspaceConfig
): ReturnType<typeof getUnmergedDictionaries> => {
  const cacheKey = config.system.baseDir;
  const cached = projectDictionaries.get(cacheKey);
  const now = Date.now();

  if (cached && now - cached.cachedAt < DICTIONARY_CACHE_TTL_MS) {
    return cached.dictionaries;
  }

  const dictionaries = getUnmergedDictionaries(config);
  projectDictionaries.set(cacheKey, { dictionaries, cachedAt: now });
  return dictionaries;
};

// ---------------------------------------------------------------------------
// Pattern helpers — derived lazily from the live config.
// ---------------------------------------------------------------------------

const isContentFile = (uri: string, config: WorkspaceConfig): boolean => {
  const fileExtensions = config.content.fileExtensions ?? [];
  return fileExtensions.some((extension) => uri.endsWith(extension));
};

// ---------------------------------------------------------------------------
// Async I/O helpers
// ---------------------------------------------------------------------------

/** Read a file as UTF-8, returning null on any error. */
const tryReadFile = async (filePath: string): Promise<string | null> => {
  try {
    return await readFile(filePath, 'utf-8');
  } catch {
    return null;
  }
};

/**
 * Read a source file for the analyzers: single-file components keep their
 * scripts only, positions unchanged. `null` on any read error.
 */
const tryReadAnalyzableFile = async (
  filePath: string
): Promise<string | null> => {
  const text = await tryReadFile(filePath);

  return text === null
    ? null
    : extractScriptContent(text, extname(filePath).toLowerCase());
};

/**
 * Run `callback` over every item with at most `limit` tasks in-flight at once.
 * JS is single-threaded so `results.push` inside callback is race-free.
 */
const runConcurrent = async <T>(
  items: T[],
  callback: (item: T) => Promise<void>,
  limit = 50
): Promise<void> => {
  if (items.length === 0) return;
  let index = 0;
  const worker = async () => {
    while (index < items.length) {
      await callback(items[index++]!);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );
};

/** Built dictionaries registered under `dictionaryKey`. */
const getDictionariesForKey = (
  config: WorkspaceConfig,
  dictionaryKey: string
): Dictionary[] =>
  (
    getUnmergedDictionariesCached(config) as Record<
      string,
      Dictionary[] | undefined
    >
  )[dictionaryKey] ?? [];

/** Whether `fieldPath` is `parentPath` or lies under it. */
const isFieldPathWithin = (
  fieldPath: string[],
  parentPath: string[]
): boolean =>
  parentPath.every((segment, index) => fieldPath[index] === segment);

/**
 * Text fields of the dictionaries the compiler extracted from `absolutePath`
 * (`compiler.saveComponents: false` leaves the raw strings in the component).
 */
const getCompilerTextFieldsOfFile = (
  absolutePath: string,
  config: WorkspaceConfig
): CompilerTextField[] => {
  const componentFilePath = toComponentFilePath(
    config.system.baseDir,
    absolutePath
  );
  const dictionaries = Object.values(
    getUnmergedDictionariesCached(config) as Record<
      string,
      CompilerDictionary[] | undefined
    >
  )
    .flat()
    .filter(
      (dictionary): dictionary is CompilerDictionary =>
        dictionary?.componentFilePath === componentFilePath
    );

  return collectCompilerTextFields(
    dictionaries,
    config.internationalization.defaultLocale
  );
};

/** The compiler-extracted string written at `offset`, as a usage target. */
const findCompilerTextTarget = (
  text: string,
  offset: number,
  absolutePath: string,
  config: WorkspaceConfig
): UsageTarget | null => {
  const fields = getCompilerTextFieldsOfFile(absolutePath, config);

  if (fields.length === 0) return null;

  const match = findCompilerTextAtOffset(text, offset, fields);

  return match
    ? {
        dictionaryKey: match.field.dictionaryKey,
        fieldPath: match.field.fieldPath,
      }
    : null;
};

/**
 * Where the compiler extracted the fields of `dictionaryKey` under
 * `fieldPath` (every field when empty): the raw strings left in the
 * components named by `componentFilePath`.
 */
const getCompilerTextUsageLocations = async (
  dictionaryKey: string,
  fieldPath: string[],
  config: WorkspaceConfig
): Promise<Location[]> => {
  const dictionariesByComponent = new Map<string, Dictionary[]>();

  for (const dictionary of getDictionariesForKey(config, dictionaryKey)) {
    if (!dictionary.componentFilePath) continue;

    dictionariesByComponent.set(dictionary.componentFilePath, [
      ...(dictionariesByComponent.get(dictionary.componentFilePath) ?? []),
      dictionary,
    ]);
  }

  const locations = await Promise.all(
    [...dictionariesByComponent].map(
      async ([componentFilePath, dictionaries]) => {
        const sourcePath = resolveComponentFilePath(
          config.system.baseDir,
          componentFilePath
        );
        const text = await tryReadFile(sourcePath);

        if (text === null) return [];

        const fields = collectCompilerTextFields(
          dictionaries,
          config.internationalization.defaultLocale
        ).filter((field) => isFieldPathWithin(field.fieldPath, fieldPath));

        return findCompilerTextMatches(text, fields).map((match) =>
          Location.create(
            pathToFileURL(sourcePath).href,
            offsetToRange(text, match.start, match.end)
          )
        );
      }
    )
  );

  return locations.flat();
};

/**
 * Match a usage (or a bare dictionary key) against the built dictionaries,
 * following the compat adapters' fallbacks (`index` whole-file catalog, flat
 * dotted keys, i18next `fallbackNS`) — see `resolveDictionaryTargets`.
 *
 * @returns Every match, own namespace first.
 */
const resolveTargets = (
  target: UsageTarget,
  config: WorkspaceConfig
): Promise<ResolvedDictionaryTarget<Dictionary>[]> =>
  resolveDictionaryTargets(
    target,
    (dictionaryKey) => getDictionariesForKey(config, dictionaryKey),
    () => Object.keys(getUnmergedDictionariesCached(config))
  );

/**
 * Where a target is declared: one location per source file (content file, or
 * one JSON catalog per locale) of every matched dictionary, the default
 * locale first so VS Code previews it.
 */
const getDeclarationLocations = async (
  target: UsageTarget,
  absolutePath: string
): Promise<Location[]> => {
  const config = getProjectConfig(absolutePath);

  if (!config) return [];

  const resolvedTargets = await resolveTargets(target, config);
  const locations = await Promise.all(
    resolvedTargets.map((resolved) =>
      getResolvedTargetLocations(resolved, config)
    )
  );

  return locations.flat();
};

/** Declaration locations of one matched dictionary field. */
const getResolvedTargetLocations = async (
  resolved: ResolvedDictionaryTarget<Dictionary>,
  config: WorkspaceConfig
): Promise<Location[]> => {
  const defaultLocale = config.internationalization?.defaultLocale;
  const sourcePaths = [
    ...new Set(
      [...resolved.dictionaries]
        .sort(
          (first, second) =>
            Number(second.locale === defaultLocale) -
            Number(first.locale === defaultLocale)
        )
        .map((dictionary) => dictionary.filePath)
        .filter((filePath): filePath is string => Boolean(filePath))
        .map((filePath) =>
          isAbsolute(filePath)
            ? filePath
            : join(config.system.baseDir, filePath)
        )
    ),
  ];

  const locations = await Promise.all(
    sourcePaths.map(async (sourcePath) => {
      const text = await tryReadFile(sourcePath);

      if (text === null) return null;

      const span = findFieldDeclaration(
        text,
        sourcePath,
        resolved.dictionaryKey,
        resolved.fieldPath
      );
      const range = span
        ? offsetToRange(text, span.start, span.end)
        : Range.create(Position.create(0, 0), Position.create(0, 0));

      return Location.create(pathToFileURL(sourcePath).href, range);
    })
  );

  return locations.filter(
    (location): location is Location => location !== null
  );
};

/**
 * Return the cached source-file list, re-scanning only when the cache has
 * expired or been explicitly invalidated (config change, watched-file event).
 */
const getSourceFiles = async (
  directory: string,
  config: WorkspaceConfig
): Promise<string[]> => {
  const now = Date.now();
  const cached = projectSourceFiles.get(directory);

  if (cached && now - cached.cachedAt < SOURCE_FILES_CACHE_TTL_MS) {
    return cached.files;
  }
  const startTime = Date.now();
  const files = buildComponentFilesList(config as unknown as IntlayerConfig, [
    '**/.output/**',
    '**/.svelte-kit/**',
    '**/src-tauri/**',
    '**/.next/**',
    '**/.nuxt/**',
    '**/.expo/**',
    '**/.vercel/**',
    '**/.turbo/**',
    '**/.tanstack/**',
    '**/dist/**',
    '**/build/**',
    '**/node_modules/**',
  ]);
  projectSourceFiles.set(directory, { files, cachedAt: Date.now() });
  log(
    `source files scanned: ${files.length} file(s) in ${Date.now() - startTime}ms`
  );
  return files;
};

/**
 * Return every source-file location that calls useIntlayer / getIntlayer with
 * the given key.
 */
const getKeyUsageLocations = async (
  key: string,
  absolutePath: string
): Promise<Location[]> => {
  const config = getProjectConfig(absolutePath);

  if (!config) return [];

  const usagePatterns = buildKeyUsagePatterns(key);

  const filePaths = await getSourceFiles(config.system.baseDir, config);
  const locations: Location[] = [];
  const startTime = Date.now();

  await runConcurrent(filePaths, async (filePath) => {
    const text = await tryReadFile(filePath);
    // Quick string check before running the regexes — skips the vast majority of files

    if (!text?.includes(key)) return;

    const seenStarts = new Set<number>();

    for (const usagePattern of usagePatterns) {
      for (const match of text.matchAll(usagePattern)) {
        const matchStart = match.index!;

        if (seenStarts.has(matchStart)) continue;

        seenStarts.add(matchStart);
        const matchEnd = matchStart + match[0].length;
        locations.push(
          Location.create(
            pathToFileURL(filePath).href,
            offsetToRange(text, matchStart, matchEnd)
          )
        );
      }
    }
  });

  locations.push(...(await getCompilerTextUsageLocations(key, [], config)));

  log(
    `getKeyUsageLocations("${key}") — ${filePaths.length} file(s) searched in ${Date.now() - startTime}ms → ${locations.length} hit(s)`
  );
  return locations;
};

/**
 * Return every source-file location that accesses the field at `fieldPath` on
 * the result of `useIntlayer(dictionaryKey)` / `getIntlayer(dictionaryKey)`.
 *
 * `fieldPath` is an array of property names from the content root to the
 * target field (e.g. `['searchInput', 'text']` for a nested field).
 * Single-element paths (e.g. `['greet']`) behave like the previous
 * single-`fieldName` API.
 */
const getFieldUsageLocations = async (
  dictionaryKey: string,
  fieldPath: string[],
  absolutePath: string
): Promise<Location[]> => {
  const config = getProjectConfig(absolutePath);

  if (!config || fieldPath.length === 0) return [];

  const leafFieldName = fieldPath[fieldPath.length - 1]!;
  const escapedKey = escapeRegularExpression(dictionaryKey);
  const escapedLeaf = escapeRegularExpression(leafFieldName);
  const useCallRegularExpression = buildCallerWithKeyPattern(dictionaryKey);

  const filePaths = await getSourceFiles(config.system.baseDir, config);
  const locations: Location[] = [];
  const startTime = Date.now();

  await runConcurrent(filePaths, async (filePath) => {
    const text = await tryReadAnalyzableFile(filePath);

    if (!text) return;

    // Pre-filter: the dictionary key, and every segment of the path unless a
    // runtime key may read it (`errors[error.code]` never spells the leaf).
    if (!text.includes(dictionaryKey)) return;

    const hasMissingSegment = fieldPath.some(
      (segment) => !text.includes(segment)
    );

    if (hasMissingSegment && !text.includes('[')) return;

    if (!useCallRegularExpression.test(text)) return;

    for (const range of findFieldRangesInFile(
      text,
      escapedKey,
      leafFieldName,
      escapedLeaf,
      fieldPath
    )) {
      locations.push(Location.create(pathToFileURL(filePath).href, range));
    }
  });

  locations.push(
    ...(await getCompilerTextUsageLocations(dictionaryKey, fieldPath, config)),
    ...(await getFallbackNamespaceUsageLocations(
      dictionaryKey,
      fieldPath,
      filePaths,
      config
    ))
  );

  log(
    `getFieldUsageLocations("${dictionaryKey}.${fieldPath.join('.')}") — ${filePaths.length} file(s) searched in ${Date.now() - startTime}ms → ${locations.length} hit(s)`
  );
  return locations;
};

/**
 * Usages reading the field at `fieldPath` (or under it) through i18next's
 * `fallbackNS`: their key is missing from the namespace they name, so the
 * runtime finds it in `dictionaryKey` — see `getFallbackNamespaceUsages`.
 */
const getFallbackNamespaceUsageLocations = async (
  dictionaryKey: string,
  fieldPath: string[],
  filePaths: string[],
  config: WorkspaceConfig
): Promise<Location[]> => {
  const locations: Location[] = [];

  await runConcurrent(filePaths, async (filePath) => {
    const text = await tryReadAnalyzableFile(filePath);

    if (!text || !mayReadFallbackNamespaces(text)) return;

    if (fieldPath.some((segment) => !text.includes(segment))) return;

    const fallbackUsages = await getFallbackNamespaceUsages(
      collectMessageUsages(text),
      dictionaryKey,
      (usageDictionaryKey) => getDictionariesForKey(config, usageDictionaryKey)
    );

    for (const usage of fallbackUsages) {
      if (!isFieldPathWithin(usage.fieldPath, fieldPath)) continue;

      locations.push(
        Location.create(
          pathToFileURL(filePath).href,
          offsetToRange(text, usage.start, usage.end)
        )
      );
    }
  });

  return locations;
};

// ---------------------------------------------------------------------------
// Diagnostics — push-based (no capability needed)
// ---------------------------------------------------------------------------

const DIAGNOSTIC_DEBOUNCE_MS = 300;
const diagnosticTimers = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Ask the client to build the project's dictionaries, at most once per project
 * root. The client answers by running the build, whose output trips the
 * watcher on `.intlayer/unmerged_dictionary/*.json` and invalidates the caches
 * here, which re-publishes diagnostics for every open document.
 */
const requestDictionaryBuild = (baseDir: string): void => {
  if (buildRequestedProjects.has(baseDir)) return;

  buildRequestedProjects.add(baseDir);

  if (clientFeatures.dictionaryBuild) {
    log(`no built dictionary under ${baseDir} — asking the client to build`);
    connection.sendNotification(DICTIONARIES_NOT_BUILT_NOTIFICATION, {
      baseDir,
    } satisfies DictionariesNotBuiltParams);
    return;
  }

  log(`no built dictionary under ${baseDir} — telling the user to build`);
  void connection.window.showWarningMessage(
    `Intlayer: no built dictionaries in ${baseDir}. Run "npx intlayer build" or start your dev server to enable navigation, hover and completion.`
  );
};

const computeDiagnostics = (
  text: string,
  config: WorkspaceConfig
): Diagnostic[] => {
  const namespaceReferences = collectNamespaceReferences(text);

  if (namespaceReferences.length === 0) return [];

  const unmergedDictionaries = getUnmergedDictionariesCached(config);
  const knownKeys = new Set(
    Object.values(unmergedDictionaries)
      .flat()
      .map((dictionary) => dictionary?.key)
      .filter((key): key is string => typeof key === 'string')
  );

  // Nothing built: the project has never run a build, or a production build
  // cleaned `.intlayer/unmerged_dictionary` without rewriting it (only dev
  // builds and editor-enabled builds write there). Every reference would be
  // flagged, so request a build rather than fill the file with false
  // positives.
  if (knownKeys.size === 0) {
    requestDictionaryBuild(config.system.baseDir);
    return [];
  }

  const diagnostics: Diagnostic[] = [];

  for (const reference of namespaceReferences) {
    if (knownKeys.has(reference.dictionaryKey)) continue;

    diagnostics.push({
      range: offsetToRange(
        text,
        reference.namespaceStart,
        reference.namespaceEnd
      ),
      severity: DiagnosticSeverity.Warning,
      source: 'intlayer',
      message: `Dictionary key "${reference.dictionaryKey}" is not declared in any content file`,
    });
  }

  return diagnostics;
};

/**
 * Where the compiler extracted the fields of `dictionaryKey`, as field usages:
 * with `saveComponents: false` the components keep their raw strings and
 * never name the dictionary.
 */
const scanCompilerTextUsages = async (
  dictionaryKey: string,
  config: WorkspaceConfig
): Promise<FileFieldUsage[]> => {
  const dictionariesByComponent = new Map<string, Dictionary[]>();

  for (const dictionary of getDictionariesForKey(config, dictionaryKey)) {
    if (!dictionary.componentFilePath) continue;

    dictionariesByComponent.set(dictionary.componentFilePath, [
      ...(dictionariesByComponent.get(dictionary.componentFilePath) ?? []),
      dictionary,
    ]);
  }

  const usages = await Promise.all(
    [...dictionariesByComponent].map(
      async ([componentFilePath, dictionaries]) => {
        const text = await tryReadFile(
          resolveComponentFilePath(config.system.baseDir, componentFilePath)
        );

        if (text === null) return null;

        const fields = collectCompilerTextFields(
          dictionaries,
          config.internationalization.defaultLocale
        );

        return analyzeCompilerTextFieldUsages(
          findCompilerTextMatches(text, fields).map((match) => ({
            dottedKey: match.field.fieldPath.join('.'),
            start: match.start,
            end: match.end,
          }))
        );
      }
    )
  );

  return usages.filter((usage): usage is FileFieldUsage => usage !== null);
};

/**
 * The fields of `dictionaryKey` each source file reads, i18next
 * `fallbackNS` reads and compiler-extracted strings included. Reused for a
 * few seconds: a scan reads every source file.
 */
const getDictionaryUsages = async (
  dictionaryKey: string,
  config: WorkspaceConfig
): Promise<FileFieldUsage[]> => {
  const cacheKey = `${config.system.baseDir}:${dictionaryKey}`;
  const cached = dictionaryUsages.get(cacheKey);

  if (cached && Date.now() - cached.cachedAt < DICTIONARY_USAGES_CACHE_TTL_MS) {
    return cached.usages;
  }

  const filePaths = await getSourceFiles(config.system.baseDir, config);
  const usages: FileFieldUsage[] = [];

  await runConcurrent(filePaths, async (filePath) => {
    const text = await tryReadFile(filePath);

    if (text === null) return;

    const mayReadThroughFallback = mayReadFallbackNamespaces(text);

    // Cheap pre-filter before parsing
    if (!text.includes(dictionaryKey) && !mayReadThroughFallback) return;

    const scriptContent = extractScriptContent(
      text,
      extname(filePath).toLowerCase()
    );
    const messageUsages = collectMessageUsages(scriptContent);
    const fallbackUsages = mayReadThroughFallback
      ? await getFallbackNamespaceUsages(
          messageUsages,
          dictionaryKey,
          (usageDictionaryKey) =>
            getDictionariesForKey(config, usageDictionaryKey)
        )
      : [];
    const fileUsage = analyzeFileFieldUsages(
      scriptContent,
      dictionaryKey,
      messageUsages,
      fallbackUsages
    );

    if (fileUsage) usages.push(fileUsage);
  });

  usages.push(...(await scanCompilerTextUsages(dictionaryKey, config)));
  dictionaryUsages.set(cacheKey, { usages, cachedAt: Date.now() });

  return usages;
};

/** A faded hint: the editor greys the span out as unused code. */
const createUnusedDiagnostic = (
  text: string,
  start: number,
  end: number,
  message: string
): Diagnostic => ({
  range: offsetToRange(text, start, end),
  severity: DiagnosticSeverity.Hint,
  tags: [DiagnosticTag.Unnecessary],
  source: 'intlayer',
  message,
});

/**
 * In a content file: the dictionary key when no source file reads the
 * dictionary, and each field no source file reads. Fields that may be read
 * (runtime keys, untraceable reads) are left alone.
 */
const computeUnusedFieldDiagnostics = async (
  text: string,
  absolutePath: string,
  config: WorkspaceConfig
): Promise<Diagnostic[]> => {
  const declaration = findDictionaryKeyDeclaration(text, absolutePath);

  if (!declaration) return [];

  const { dictionaryKey } = declaration;
  const dictionaries = getDictionariesForKey(config, dictionaryKey);

  // Compiler content without saveComponents is traceable only through the
  // `componentFilePath` of the built dictionaries: without it, nothing to judge
  const isCompilerOutput =
    config.compiler?.enabled && !config.compiler?.saveComponents;

  if (
    isCompilerOutput &&
    !dictionaries.some((dictionary) => dictionary.componentFilePath)
  ) {
    return [];
  }

  const usages = await getDictionaryUsages(dictionaryKey, config);

  if (usages.length === 0) {
    const ownPath = normalizePath(absolutePath);
    const hasOtherDeclaration = dictionaries.some(
      (dictionary) =>
        dictionary.location === 'remote' ||
        (dictionary.filePath &&
          normalizePath(
            isAbsolute(dictionary.filePath)
              ? dictionary.filePath
              : join(config.system.baseDir, dictionary.filePath)
          ) !== ownPath)
    );

    // Another declaration of the key may be the one in use
    return hasOtherDeclaration
      ? []
      : [
          createUnusedDiagnostic(
            text,
            declaration.start,
            declaration.end,
            `Dictionary "${dictionaryKey}" is never used in the project`
          ),
        ];
  }

  return findUnreadContentFields(
    collectContentFieldSpans(text, extname(absolutePath).toLowerCase()),
    usages
  )
    .filter(({ reason }) => reason.kind === 'unused')
    .map(({ field }) =>
      createUnusedDiagnostic(
        text,
        field.start,
        field.end,
        `Field "${field.dottedKey}" is not used in the project`
      )
    );
};

const sendDiagnosticsForDocument = async (
  uri: string,
  text: string,
  version: number | null
): Promise<void> => {
  const absolutePath = uriToPath(uri);
  const config = getProjectConfig(absolutePath);
  const analyzableText = getAnalyzableText(uri, text);
  let diagnostics: Diagnostic[] = [];

  if (config && isContentFile(uri, config)) {
    diagnostics = clientFeatures.unusedFields
      ? []
      : await computeUnusedFieldDiagnostics(text, absolutePath, config).catch(
          (error: unknown) => {
            log(`unused field scan failed: ${error}`);
            return [];
          }
        );
  } else if (config && analyzableText !== null) {
    diagnostics = computeDiagnostics(analyzableText, config);
  }

  connection.sendDiagnostics({
    uri,
    version: version ?? undefined,
    diagnostics,
  });
};

const scheduleDiagnostics = (
  uri: string,
  text: string,
  version: number | null
): void => {
  const existing = diagnosticTimers.get(uri);

  if (existing !== undefined) clearTimeout(existing);

  diagnosticTimers.set(
    uri,
    setTimeout(() => {
      diagnosticTimers.delete(uri);
      void sendDiagnosticsForDocument(uri, text, version);
    }, DIAGNOSTIC_DEBOUNCE_MS)
  );
};

// ---------------------------------------------------------------------------
// Completion context detection
// ---------------------------------------------------------------------------

type CompletionCtx =
  | { kind: 'key' }
  | { kind: 'field'; dictionaryKey: string; fieldPath: string[] }
  | null;

/** Find the dictionary key for a simple variable assigned from any registered caller. */
const resolveVariableToDictionaryKey = (
  program: OxcNode,
  varName: string
): string | null => {
  let result: string | null = null;

  walkAst(program, (node) => {
    if (result) return true;

    if (node['type'] !== 'VariableDeclarator') return;
    const id = node['id'] as OxcNode | undefined;

    if (id?.['type'] !== 'Identifier' || (id['name'] as string) !== varName)
      return;
    const init = node['init'] as OxcNode | undefined;

    if (!init) return;
    result = matchCallNamespace(init);
    return true;
  });
  return result;
};

/**
 * Detect what kind of completion is appropriate at the given offset.
 *
 * Handles:
 *   - key completion: cursor inside first string arg of useIntlayer/getIntlayer
 *   - field (member): cursor after `variable.` where variable came from useIntlayer
 *   - field (destructure): cursor inside `const { | } = useIntlayer("key")`
 */
const getCompletionContext = (
  textBefore: string,
  textAfter: string,
  program: OxcNode | null
): CompletionCtx => {
  // Key completion

  if (
    new RegExp(
      `\\b(?:${getCallerNamesAlternation()})\\b(?:<[^<>]*>)?\\s*\\(\\s*['"\`][^'"\`\\n]*$`
    ).test(textBefore)
  ) {
    return { kind: 'key' };
  }

  // Field completion via member access: rootVar.path.to.
  const memberMatch = /\b(\w+)((?:\.\w+)*)\.$/.exec(textBefore);

  if (memberMatch && program) {
    const rootVar = memberMatch[1]!;
    const chainStr = memberMatch[2]!;
    const dictKey = resolveVariableToDictionaryKey(program, rootVar);

    if (dictKey) {
      const fieldPath = chainStr ? chainStr.slice(1).split('.') : [];
      return { kind: 'field', dictionaryKey: dictKey, fieldPath };
    }
  }

  // Field completion inside destructuring: const { | } = useIntlayer("key")

  if (/(?:const|let|var)\s*\{[^}]*$/.test(textBefore)) {
    const destructMatch = new RegExp(
      `^[^}]*\\}\\s*=\\s*(?:${getCallerNamesAlternation()})(?:<[^<>]*>)?\\s*\\(\\s*['"\`]([^'"\`\\n]+)['"\`]`
    ).exec(textAfter);

    if (destructMatch) {
      return { kind: 'field', dictionaryKey: destructMatch[1]!, fieldPath: [] };
    }
  }

  return null;
};

connection.onInitialize((parameters: InitializeParams): InitializeResult => {
  const initializationOptions = parameters.initializationOptions as
    | IntlayerInitializationOptions
    | undefined;

  clientFeatures = initializationOptions?.clientFeatures ?? {};
  canRegisterFileWatchers = Boolean(
    parameters.capabilities.workspace?.didChangeWatchedFiles
      ?.dynamicRegistration
  );
  canRefreshInlayHints = Boolean(
    parameters.capabilities.workspace?.inlayHint?.refreshSupport
  );
  workspaceRoot =
    parameters.rootPath ||
    (parameters.workspaceFolders?.[0]?.uri
      ? uriToPath(parameters.workspaceFolders[0].uri)
      : undefined);
  invalidateConfigCaches();

  log(`initialized — workspaceRoot: ${workspaceRoot ?? '(none)'}`);

  if (parameters.workspaceFolders?.length) {
    log(
      `workspaceFolders: ${parameters.workspaceFolders.map((folder) => folder.name).join(', ')}`
    );
  }

  return {
    capabilities: {
      textDocumentSync: {
        openClose: true,
        change: TextDocumentSyncKind.Incremental,
        // Saved sources change which content fields are read
        save: { includeText: false },
      },
      definitionProvider: true,
      referencesProvider: true,
      hoverProvider: true,
      completionProvider: {
        triggerCharacters: ['"', "'", '`', '.'],
        resolveProvider: false,
      },
      inlayHintProvider: !clientFeatures.valuePreview,
    },
  };
});

// Clients without their own watchers (Zed, Neovim, Helix…) would otherwise
// never report a rebuild, leaving the caches and diagnostics stale.
connection.onInitialized(() => {
  if (clientFeatures.fileWatching || !canRegisterFileWatchers) return;

  void connection.client.register(DidChangeWatchedFilesNotification.type, {
    watchers: INVALIDATING_FILE_GLOBS.map((globPattern) => ({ globPattern })),
  });
});

/**
 * Usages of the key or field under the cursor of a content file: the
 * components reading it.
 *
 * @returns `null` when the cursor is on neither a key nor a field.
 */
const getContentFileUsageLocations = async (
  text: string,
  offset: number,
  uri: string,
  absolutePath: string
): Promise<Location[] | null> => {
  // Cursor on `key: "…"` → all useIntlayer(key) call sites
  const key = findKeyInContentFile(text, offset);

  if (key) {
    const locations = await getKeyUsageLocations(key, absolutePath);
    log(`content file — key "${key}" → ${locations.length} call site(s)`);
    return locations;
  }

  // Cursor on a content field → all field usage sites
  const extension = uri.match(/\.[^.]+$/)?.[0] ?? '';
  const fieldInfo = findContentFieldAtOffset(text, offset, extension);

  if (!fieldInfo) return null;

  const locations = await getFieldUsageLocations(
    fieldInfo.dictionaryKey,
    fieldInfo.fieldPath,
    absolutePath
  );
  log(
    `content file — field "${fieldInfo.fieldPath.join('.')}" → ${locations.length} usage(s)`
  );
  return locations;
};

connection.onDefinition(async (parameters) => {
  const uri = parameters.textDocument.uri;
  const absolutePath = uriToPath(uri);
  const position = parameters.position;
  const document = documents.get(uri);

  if (!document) {
    log(`onDefinition — document not found in cache: ${uri}`);
    return null;
  }

  const text = document.getText();
  const offset = document.offsetAt(position);
  const shortenedUri = uri
    .replace(/^file:\/\//, '')
    .split('/')
    .slice(-2)
    .join('/');

  log(`onDefinition — ${shortenedUri} ${position.line}:${position.character}`);
  const config = getProjectConfig(absolutePath);

  if (config && isContentFile(uri, config)) {
    // The VS Code extension answers content-file → component navigation with
    // its own provider (DefinitionLinks with an origin range); answering too
    // would list every usage twice.
    if (clientFeatures.contentDefinition) {
      log('onDefinition — content file: delegating to extension provider');
      return null;
    }

    const locations = await getContentFileUsageLocations(
      text,
      offset,
      uri,
      absolutePath
    );
    return locations?.length ? locations : null;
  }

  const analyzableText = getAnalyzableText(uri, text);

  if (analyzableText === null) return null;

  // Cursor on the key string / function name → navigate to content declaration.
  const key = findKeyAtOffset(analyzableText, offset);

  if (key) {
    log(
      `onDefinition — useIntlayer key: "${key}" → searching content declarations`
    );
    const locations = await getDeclarationLocations(
      { dictionaryKey: key, fieldPath: [] },
      absolutePath
    );
    log(
      `onDefinition — found ${locations.length} content declaration(s) for key "${key}"`
    );
    return locations.length ? locations : null;
  }

  // Cursor on any message usage: destructured property, member access,
  // t('path.to.field') call, formatMessage({ id }), <Trans>, lingui t`…`, …
  const usage = findMessageUsageAtOffset(analyzableText, offset);

  // Dictionary-level usages (a bare content variable) land on the dictionary.
  if (usage) {
    log(
      `onDefinition — usage: "${[usage.dictionaryKey, ...usage.fieldPath].join('.')}" (${usage.callerName}) → searching declaration`
    );
    const locations = await getDeclarationLocations(usage, absolutePath);
    log(`onDefinition — found ${locations.length} declaration(s)`);
    return locations.length ? locations : null;
  }

  // Cursor on a raw string the compiler extracted (`saveComponents: false`)
  const compilerTarget = config
    ? findCompilerTextTarget(analyzableText, offset, absolutePath, config)
    : null;

  if (compilerTarget) {
    log(
      `onDefinition — compiler text: "${[compilerTarget.dictionaryKey, ...compilerTarget.fieldPath].join('.')}" → searching declaration`
    );
    const locations = await getDeclarationLocations(
      compilerTarget,
      absolutePath
    );
    log(`onDefinition — found ${locations.length} declaration(s)`);
    return locations.length ? locations : null;
  }

  log('onDefinition — no Intlayer key at cursor, no result');
  return null;
});

/**
 * "Find All References" handler (Shift+F12).
 *
 * From a content file, returns every source-file location that uses the key or
 * field at the cursor — the reverse direction of Go-to-Definition.
 *
 * From a source file, returns all content-file declarations for the key or
 * field at the cursor — complementing what Go-to-Definition already handles.
 */
connection.onReferences(async (parameters: ReferenceParams) => {
  const uri = parameters.textDocument.uri;
  const absolutePath = uriToPath(uri);
  const position = parameters.position;
  const document = documents.get(uri);

  if (!document) return null;

  const text = document.getText();
  const offset = document.offsetAt(position);
  const shortenedUri = uri
    .replace(/^file:\/\//, '')
    .split('/')
    .slice(-2)
    .join('/');

  log(`onReferences — ${shortenedUri} ${position.line}:${position.character}`);
  const config = getProjectConfig(absolutePath);

  if (config && isContentFile(uri, config)) {
    const locations = await getContentFileUsageLocations(
      text,
      offset,
      uri,
      absolutePath
    );
    return locations?.length ? locations : null;
  }

  const analyzableText = getAnalyzableText(uri, text);

  if (analyzableText === null) return null;

  // Source file: key string → content-file declarations
  const key = findKeyAtOffset(analyzableText, offset);

  if (key) {
    const locations = await getDeclarationLocations(
      { dictionaryKey: key, fieldPath: [] },
      absolutePath
    );
    log(`onReferences — key "${key}" → ${locations.length} declaration(s)`);
    return locations.length ? locations : null;
  }

  // Source file: field property, t('field') call, JSX message component, …
  // → content-file field definitions
  const usage = findMessageUsageAtOffset(analyzableText, offset);

  const fieldTarget =
    usage && usage.fieldPath.length > 0
      ? usage
      : config
        ? findCompilerTextTarget(analyzableText, offset, absolutePath, config)
        : null;

  if (fieldTarget) {
    const locations = await getDeclarationLocations(fieldTarget, absolutePath);
    log(
      `onReferences — field "${fieldTarget.fieldPath.join('.')}" → ${locations.length} content definition(s)`
    );
    return locations.length ? locations : null;
  }

  return null;
});

// ---------------------------------------------------------------------------
// Hover
// ---------------------------------------------------------------------------

connection.onHover(async (parameters: HoverParams): Promise<Hover | null> => {
  const uri = parameters.textDocument.uri;
  const absolutePath = uriToPath(uri);
  const document = documents.get(uri);

  if (!document) return null;

  const text = document.getText();
  const offset = document.offsetAt(parameters.position);
  const config = getProjectConfig(absolutePath);

  if (!config) return null;

  if (isContentFile(uri, config)) {
    // Cursor on `key: "..."` declaration
    const key = findKeyInContentFile(text, offset);

    if (key) {
      const dicts = getDictionariesForKey(config, key);

      if (dicts.length > 0) {
        return {
          contents: {
            kind: MarkupKind.Markdown,
            value: formatDictionaryHover(dicts, key),
          },
        };
      }
    }

    // Cursor on a content field
    const ext = uri.match(/\.[^.]+$/)?.[0] ?? '';
    const fieldInfo = findContentFieldAtOffset(text, offset, ext);

    if (fieldInfo) {
      const dicts = getDictionariesForKey(config, fieldInfo.dictionaryKey);

      if (dicts.length > 0) {
        const hoverText = formatFieldHover(
          dicts,
          fieldInfo.dictionaryKey,
          fieldInfo.fieldPath
        );

        if (hoverText) {
          return {
            contents: { kind: MarkupKind.Markdown, value: hoverText },
          };
        }
      }
    }

    return null;
  }

  const analyzableText = getAnalyzableText(uri, text);

  if (analyzableText === null) return null;

  // Source file: cursor on the key string inside useIntlayer("key"), or on
  // any message usage (field property, t('field'), formatMessage({ id }),
  // <Trans>, lingui t`…`, …)
  const key = findKeyAtOffset(analyzableText, offset);
  const target: UsageTarget | null = key
    ? { dictionaryKey: key, fieldPath: [] }
    : (findMessageUsageAtOffset(analyzableText, offset) ??
      findCompilerTextTarget(analyzableText, offset, absolutePath, config));

  if (!target) return null;

  const [resolved] = await resolveTargets(target, config);

  if (!resolved) return null;

  if (resolved.fieldPath.length === 0) {
    return {
      contents: {
        kind: MarkupKind.Markdown,
        value: formatDictionaryHover(
          resolved.dictionaries,
          resolved.dictionaryKey
        ),
      },
    };
  }

  const hoverText = formatFieldHover(
    resolved.dictionaries,
    resolved.dictionaryKey,
    resolved.fieldPath
  );

  return hoverText
    ? { contents: { kind: MarkupKind.Markdown, value: hoverText } }
    : null;
});

// ---------------------------------------------------------------------------
// Completion
// ---------------------------------------------------------------------------

connection.onCompletion(
  async (parameters: CompletionParams): Promise<CompletionItem[] | null> => {
    const uri = parameters.textDocument.uri;
    const absolutePath = uriToPath(uri);
    const document = documents.get(uri);

    if (!document) return null;

    const text = document.getText();
    const offset = document.offsetAt(parameters.position);
    const config = getProjectConfig(absolutePath);

    if (!config) return null;

    // Key completion reads the raw text (templates included); member access
    // resolves variables through the script alone
    const program = parseText(getAnalyzableText(uri, text) ?? text);
    const context = getCompletionContext(
      text.slice(0, offset),
      text.slice(offset),
      program
    );

    if (!context) return null;

    const unmergedDictionaries = getUnmergedDictionariesCached(config);

    if (context.kind === 'key') {
      const seen = new Set<string>();
      const items: CompletionItem[] = [];
      for (const dictionary of Object.values(unmergedDictionaries).flat()) {
        if (!dictionary?.key || seen.has(dictionary.key)) continue;

        seen.add(dictionary.key);
        items.push({
          label: dictionary.key,
          kind: CompletionItemKind.Value,
          detail: dictionary.title ?? undefined,
          documentation: dictionary.description
            ? { kind: MarkupKind.Markdown, value: dictionary.description }
            : undefined,
        });
      }
      log(`onCompletion — key: ${items.length} dictionary keys`);
      return items.length > 0 ? items : null;
    }

    if (context.kind === 'field') {
      const dictionaries = Object.values(unmergedDictionaries)
        .flat()
        .filter((dictionary) => dictionary?.key === context.dictionaryKey);

      if (dictionaries.length === 0) return null;

      const primary = dictionaries[0]!;
      const fields = getFieldsAtPath(primary.content, context.fieldPath);
      const items: CompletionItem[] = fields.map((fieldName) => {
        const value = getFieldByPath(primary.content, [
          ...context.fieldPath,
          fieldName,
        ]);
        return {
          label: fieldName,
          kind: CompletionItemKind.Field,
          detail: formatFieldValue(value),
        };
      });
      log(
        `onCompletion — field "${context.dictionaryKey}.${context.fieldPath.join('.')}": ${items.length} field(s)`
      );
      return items.length > 0 ? items : null;
    }

    return null;
  }
);

// ---------------------------------------------------------------------------
// Inlay hints — field value previews
// ---------------------------------------------------------------------------

/** Preview of the field a usage reads, in the default locale. */
const resolveValuePreview = async (
  target: UsageTarget,
  config: WorkspaceConfig
): Promise<string | null> => {
  const [resolved] = await resolveTargets(target, config);

  if (!resolved) return null;

  const { defaultLocale } = config.internationalization;
  const rawValue = getValueFromPath(
    pickPreviewContent(resolved.dictionaries, defaultLocale),
    resolved.fieldPath,
    defaultLocale,
    false
  );

  if (rawValue === null || rawValue === undefined) return null;

  return formatContentPreview(
    resolveIntlayerNode(rawValue, defaultLocale, (dictionaryKey) =>
      pickPreviewContent(
        getDictionariesForKey(config, dictionaryKey),
        defaultLocale
      )
    )
  );
};

connection.languages.inlayHint.on(
  async (parameters: InlayHintParams): Promise<InlayHint[] | null> => {
    const uri = parameters.textDocument.uri;
    const document = documents.get(uri);

    if (!document) return null;

    const config = getProjectConfig(uriToPath(uri));

    if (!config || isContentFile(uri, config)) return null;

    const analyzableText = getAnalyzableText(uri, document.getText());

    if (analyzableText === null) return null;

    const rangeStart = document.offsetAt(parameters.range.start);
    const rangeEnd = document.offsetAt(parameters.range.end);
    const hints = await collectValueHints(
      analyzableText,
      (target) => resolveValuePreview(target, config),
      (offset) => offset >= rangeStart && offset <= rangeEnd
    );

    return hints.map(({ offset, label }) => ({
      position: document.positionAt(offset),
      label,
      paddingLeft: true,
    }));
  }
);

// ---------------------------------------------------------------------------
// Push diagnostics
// ---------------------------------------------------------------------------

documents.onDidOpen((event) => {
  void sendDiagnosticsForDocument(
    event.document.uri,
    event.document.getText(),
    event.document.version
  );
});

documents.onDidChangeContent((event) => {
  scheduleDiagnostics(
    event.document.uri,
    event.document.getText(),
    event.document.version
  );
});

// Unused-field hints read the sources from disk: refresh them on save
documents.onDidSave((event) => {
  dictionaryUsages.clear();

  for (const document of documents.all()) {
    if (document.uri === event.document.uri) continue;

    const config = getProjectConfig(uriToPath(document.uri));

    if (config && isContentFile(document.uri, config)) {
      scheduleDiagnostics(document.uri, document.getText(), document.version);
    }
  }
});

documents.onDidClose((event) => {
  const uri = event.document.uri;
  const timer = diagnosticTimers.get(uri);

  if (timer !== undefined) {
    clearTimeout(timer);
    diagnosticTimers.delete(uri);
  }
  connection.sendDiagnostics({ uri, diagnostics: [] });
});

// Invalidate the source-file list whenever the client reports a file change.
// The client registers a watcher for *.content.* files; any creation or
// deletion means the project layout may have changed.
connection.onDidChangeWatchedFiles(() => {
  invalidateConfigCaches();
  log(
    'watched files changed — source file list and dictionary cache invalidated'
  );

  // Diagnostics are only recomputed on open/change, so a key reported as
  // undeclared would stay flagged after its content file (or the built
  // dictionaries) appear. Re-publish for every open document.
  for (const document of documents.all()) {
    scheduleDiagnostics(document.uri, document.getText(), document.version);
  }

  // Previews read the built dictionaries too
  if (canRefreshInlayHints && !clientFeatures.valuePreview) {
    void connection.languages.inlayHint.refresh();
  }
});

// Make the text document manager listen on the connection
// for open, change and close text document events
documents.listen(connection);

// Listen on the connection
connection.listen();
