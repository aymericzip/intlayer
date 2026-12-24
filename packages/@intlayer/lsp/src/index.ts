#!/usr/bin/env node
import { extname, isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hasDeclarationExtension } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { TextDocument } from 'vscode-languageserver-textdocument';
import {
  type CompletionItem,
  CompletionItemKind,
  type CompletionParams,
  createConnection,
  type Diagnostic,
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
  type CompilerDictionary,
  collectCompilerTextFields,
  findCompilerTextAtOffset,
  toComponentFilePath,
} from './compilerTextUsage';
import { getCompletionContext } from './completionContext';
import {
  formatContentPreview,
  getValueFromPath,
  pickPreviewContent,
  resolveIntlayerNode,
} from './contentPreview';
import { computeContentSyntaxDiagnostics } from './contentSyntaxDiagnostics';
import {
  computeUndeclaredKeyDiagnostics,
  computeUnusedContentDiagnostics,
  isUnparsableScript,
} from './diagnostics';
import {
  formatDictionaryHover,
  formatFieldHover,
  formatFieldValue,
  getFieldByPath,
  getFieldsAtPath,
} from './dictionaryUtils';
import { extractScriptContent } from './extractScript';
import { findFieldDeclaration } from './findFieldDeclaration';
import { offsetToRange } from './findFieldInFile';
import { findKeyAtOffset } from './findKeyAtOffset';
import {
  findContentFieldAtOffset,
  findKeyInContentFile,
} from './findKeyInContentFile';
import { isV9Project } from './isV9Project';
import {
  createProjectState,
  findEnclosingFolder,
  INVALIDATING_FILE_GLOBS,
} from './projectState';
import {
  findFieldUsageLocations,
  findKeyUsageLocations,
  type ProjectSources,
  scanDictionaryUsages,
} from './projectUsages';
import {
  DICTIONARIES_NOT_BUILT_NOTIFICATION,
  type DictionariesNotBuiltParams,
  type IntlayerClientFeatures,
  type IntlayerInitializationOptions,
} from './protocol';
import {
  type ResolvedDictionaryTarget,
  resolveDictionaryTargets,
  type UsageTarget,
} from './resolveDictionaryTarget';
import { createSourceReader } from './sourceReader';
import { uriToPath } from './uriToPath';
import {
  collectNamespaceReferences,
  findMessageUsageAtOffset,
  type MessageUsage,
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

/** Folders open in the editor. */
let workspaceFolders: string[] = [];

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
 * Project roots already reported to the client as having no built dictionary.
 * Keeps the notification to one per project instead of one per open document;
 * cleared on invalidation so a later regression is reported again.
 */
const buildRequestedProjects = new Set<string>();

const project = createProjectState({
  log,
  getWorkspaceRoot: (fileDirectory) =>
    findEnclosingFolder(workspaceFolders, fileDirectory) ?? workspaceFolders[0],
});

const isContentFile = (uri: string, config: IntlayerConfig | null): boolean =>
  hasDeclarationExtension(uri, config?.content.rules);

/** The compiler-extracted string written at `offset`, as a usage target. */
const findCompilerTextTarget = (
  text: string,
  offset: number,
  absolutePath: string,
  config: IntlayerConfig
): UsageTarget | null => {
  const componentFilePath = toComponentFilePath(
    config.system.baseDir,
    absolutePath
  );
  const dictionaries = Object.values(project.getDictionaries(config))
    .flat()
    .filter(
      (dictionary): dictionary is CompilerDictionary & Dictionary =>
        dictionary?.componentFilePath === componentFilePath
    );
  const fields = collectCompilerTextFields(
    dictionaries,
    config.internationalization.defaultLocale
  );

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
 * Match a usage (or a bare dictionary key) against the built dictionaries,
 * following the compat adapters' fallbacks (`index` whole-file catalog, flat
 * dotted keys, i18next `fallbackNS`) — see `resolveDictionaryTargets`.
 *
 * @returns Every match, own namespace first.
 */
const resolveTargets = (
  target: UsageTarget,
  config: IntlayerConfig
): Promise<ResolvedDictionaryTarget<Dictionary>[]> =>
  resolveDictionaryTargets(
    target,
    (dictionaryKey) => project.getDictionariesForKey(config, dictionaryKey),
    () => Object.keys(project.getDictionaries(config))
  );

/**
 * Where a target is declared: one location per source file (content file, or
 * one JSON catalog per locale) of every matched dictionary, the default
 * locale first so VS Code previews it.
 */
const getDeclarationLocations = async (
  target: UsageTarget,
  config: IntlayerConfig
): Promise<Location[]> => {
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
  config: IntlayerConfig
): Promise<Location[]> => {
  const defaultLocale = config.internationalization?.defaultLocale;
  const sourceReader = createSourceReader(documents.all());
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
      const text = await sourceReader.readText(sourcePath);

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

/** What the searches over the sources of a project read, open buffers first. */
const getProjectSources = (config: IntlayerConfig): ProjectSources => ({
  ...createSourceReader(documents.all()),
  baseDir: config.system.baseDir,
  defaultLocale: config.internationalization.defaultLocale,
  filePaths: project.getSourceFiles(config),
  getDictionaries: (dictionaryKey) =>
    project.getDictionariesForKey(config, dictionaryKey),
});

/**
 * What the cursor points at in a source file: a dictionary key, any message
 * usage (field property, `t('field')`, `formatMessage({ id })`, `<Trans>`,
 * lingui ``t`…` ``, …) or a raw string the compiler extracted.
 *
 * @param isRelevantUsage - Leaves out the message usages the request ignores.
 */
const findTargetAtOffset = (
  analyzableText: string,
  offset: number,
  absolutePath: string,
  config: IntlayerConfig,
  isRelevantUsage: (usage: MessageUsage) => boolean = () => true
): UsageTarget | null => {
  const dictionaryKey = findKeyAtOffset(analyzableText, offset);

  if (dictionaryKey) return { dictionaryKey, fieldPath: [] };

  const usage = findMessageUsageAtOffset(analyzableText, offset);

  return usage && isRelevantUsage(usage)
    ? usage
    : findCompilerTextTarget(analyzableText, offset, absolutePath, config);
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

const computeSourceDiagnostics = (
  text: string,
  config: IntlayerConfig
): Diagnostic[] => {
  const references = collectNamespaceReferences(text);

  if (references.length === 0) return [];

  const declaredKeys = new Set(
    Object.values(project.getDictionaries(config))
      .flat()
      .map((dictionary) => dictionary?.key)
      .filter((key) => typeof key === 'string')
  );

  // Nothing built: the project has never run a build, or a production build
  // cleaned `.intlayer/unmerged_dictionary` without rewriting it (only dev
  // builds and editor-enabled builds write there). Every reference would be
  // flagged, so request a build rather than fill the file with false
  // positives.
  if (declaredKeys.size === 0) {
    requestDictionaryBuild(config.system.baseDir);
    return [];
  }

  return computeUndeclaredKeyDiagnostics(text, references, declaredKeys);
};

/** Diagnostics of a content file or of a source file. */
const computeDocumentDiagnostics = async (
  uri: string,
  text: string,
  absolutePath: string
): Promise<Diagnostic[]> => {
  const config = project.getConfig(absolutePath);

  if (!config) return [];

  if (isContentFile(uri, config)) {
    // v9 projects write the `nodeType` syntax, which v10 refuses
    const syntaxDiagnostics = isV9Project(config)
      ? []
      : computeContentSyntaxDiagnostics(text, absolutePath);

    if (clientFeatures.unusedFields) return syntaxDiagnostics;

    try {
      const unusedDiagnostics = await computeUnusedContentDiagnostics(
        text,
        absolutePath,
        {
          config,
          getDictionaries: (dictionaryKey) =>
            project.getDictionariesForKey(config, dictionaryKey),
          getUsages: (dictionaryKey) =>
            project.getDictionaryUsages(config, dictionaryKey, () =>
              scanDictionaryUsages(dictionaryKey, getProjectSources(config))
            ),
        }
      );

      return [...syntaxDiagnostics, ...unusedDiagnostics];
    } catch (error) {
      log(`unused field scan failed: ${error}`);
      return syntaxDiagnostics;
    }
  }

  const analyzableText = getAnalyzableText(uri, text);

  return analyzableText === null
    ? []
    : computeSourceDiagnostics(analyzableText, config);
};

const publishDocumentDiagnostics = async (
  document: TextDocument
): Promise<void> => {
  const { uri, version } = document;
  const text = document.getText();
  const absolutePath = uriToPath(uri);

  // Keep the published diagnostics while a line is being typed
  if (isUnparsableScript(text, absolutePath)) return;

  const diagnostics = await computeDocumentDiagnostics(uri, text, absolutePath);

  // Edited or closed during the scan: these diagnostics are outdated
  if (documents.get(uri)?.version !== version) return;

  connection.sendDiagnostics({ uri, version, diagnostics });
};

/**
 * Publish the diagnostics of a document. Never rejects: no request awaits it,
 * and an unhandled rejection ends the server.
 */
const sendDocumentDiagnostics = async (
  document: TextDocument
): Promise<void> => {
  try {
    await publishDocumentDiagnostics(document);
  } catch (error) {
    log(`diagnostics of ${document.uri} failed: ${error}`);
  }
};

const scheduleDiagnostics = (document: TextDocument): void => {
  const { uri } = document;

  clearTimeout(diagnosticTimers.get(uri));

  diagnosticTimers.set(
    uri,
    setTimeout(() => {
      diagnosticTimers.delete(uri);
      void sendDocumentDiagnostics(document);
    }, DIAGNOSTIC_DEBOUNCE_MS)
  );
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
  const folderUris =
    parameters.workspaceFolders?.map(({ uri }) => uri) ??
    (parameters.rootUri ? [parameters.rootUri] : []);

  workspaceFolders = folderUris.map((uri) => uriToPath(uri));
  project.invalidate();

  log(
    `initialized — workspaceFolders: ${workspaceFolders.join(', ') || '(none)'}`
  );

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
  config: IntlayerConfig
): Promise<Location[] | null> => {
  // Cursor on `key: "…"` → all useIntlayer(key) call sites
  const key = findKeyInContentFile(text, offset, uriToPath(uri));

  if (key) {
    const locations = await findKeyUsageLocations(
      key,
      getProjectSources(config)
    );
    log(`content file — key "${key}" → ${locations.length} call site(s)`);
    return locations;
  }

  // Cursor on a content field → all field usage sites
  const extension = uri.match(/\.[^.]+$/)?.[0] ?? '';
  const fieldInfo = findContentFieldAtOffset(text, offset, extension);

  if (!fieldInfo) return null;

  const locations = await findFieldUsageLocations(
    fieldInfo.dictionaryKey,
    fieldInfo.fieldPath,
    getProjectSources(config)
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
  const config = project.getConfig(absolutePath);

  if (!config) return null;

  if (isContentFile(uri, config)) {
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
      config
    );
    return locations?.length ? locations : null;
  }

  const analyzableText = getAnalyzableText(uri, text);

  if (analyzableText === null) return null;

  // Dictionary-level usages (a bare content variable) land on the dictionary.
  const target = findTargetAtOffset(
    analyzableText,
    offset,
    absolutePath,
    config
  );

  if (!target) {
    log('onDefinition — no Intlayer key at cursor, no result');
    return null;
  }

  const locations = await getDeclarationLocations(target, config);
  log(
    `onDefinition — "${[target.dictionaryKey, ...target.fieldPath].join('.')}" → ${locations.length} declaration(s)`
  );
  return locations.length ? locations : null;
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
  const config = project.getConfig(absolutePath);

  if (!config) return null;

  if (isContentFile(uri, config)) {
    const locations = await getContentFileUsageLocations(
      text,
      offset,
      uri,
      config
    );
    return locations?.length ? locations : null;
  }

  const analyzableText = getAnalyzableText(uri, text);

  if (analyzableText === null) return null;

  const target = findTargetAtOffset(
    analyzableText,
    offset,
    absolutePath,
    config,
    (usage) => usage.fieldPath.length > 0
  );

  if (!target) return null;

  const locations = await getDeclarationLocations(target, config);
  log(
    `onReferences — "${[target.dictionaryKey, ...target.fieldPath].join('.')}" → ${locations.length} declaration(s)`
  );
  return locations.length ? locations : null;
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
  const config = project.getConfig(absolutePath);

  if (!config) return null;

  if (isContentFile(uri, config)) {
    // Cursor on `key: "..."` declaration
    const key = findKeyInContentFile(text, offset, uriToPath(uri));

    if (key) {
      const dicts = project.getDictionariesForKey(config, key);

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
      const dicts = project.getDictionariesForKey(
        config,
        fieldInfo.dictionaryKey
      );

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

  const target = findTargetAtOffset(
    analyzableText,
    offset,
    absolutePath,
    config
  );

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
    const config = project.getConfig(absolutePath);

    if (!config) return null;

    const context = getCompletionContext(
      text,
      getAnalyzableText(uri, text) ?? text,
      offset
    );

    if (!context) return null;

    if (context.kind === 'key') {
      const seen = new Set<string>();
      const items: CompletionItem[] = [];
      for (const dictionary of Object.values(
        project.getDictionaries(config)
      ).flat()) {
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

    // Several files may declare parts of the same dictionary
    const itemsByField = new Map<string, CompletionItem>();

    for (const { content } of project.getDictionariesForKey(
      config,
      context.dictionaryKey
    )) {
      for (const fieldName of getFieldsAtPath(content, context.fieldPath)) {
        if (itemsByField.has(fieldName)) continue;

        const value = getFieldByPath(content, [
          ...context.fieldPath,
          fieldName,
        ]);

        itemsByField.set(fieldName, {
          label: fieldName,
          kind: CompletionItemKind.Field,
          detail: formatFieldValue(value),
        });
      }
    }

    log(
      `onCompletion — field "${context.dictionaryKey}.${context.fieldPath.join('.')}": ${itemsByField.size} field(s)`
    );
    return itemsByField.size > 0 ? [...itemsByField.values()] : null;
  }
);

// ---------------------------------------------------------------------------
// Inlay hints — field value previews
// ---------------------------------------------------------------------------

/** Preview of the field a usage reads, in the default locale. */
const resolveValuePreview = async (
  target: UsageTarget,
  config: IntlayerConfig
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
        project.getDictionariesForKey(config, dictionaryKey),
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

    const config = project.getConfig(uriToPath(uri));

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

/** Documents just opened: their first content event is no edit. */
const openedDocuments = new WeakSet<TextDocument>();

documents.onDidOpen(({ document }) => {
  openedDocuments.add(document);
  void sendDocumentDiagnostics(document);
});

documents.onDidChangeContent(({ document }) => {
  if (openedDocuments.delete(document)) return;

  scheduleDiagnostics(document);
});

// Unused-field hints read the sources: refresh them on save
documents.onDidSave((event) => {
  project.clearDictionaryUsages();

  for (const document of documents.all()) {
    if (document.uri === event.document.uri) continue;

    const config = project.getConfig(uriToPath(document.uri));

    if (isContentFile(document.uri, config)) scheduleDiagnostics(document);
  }
});

documents.onDidClose((event) => {
  const uri = event.document.uri;

  clearTimeout(diagnosticTimers.get(uri));
  diagnosticTimers.delete(uri);
  connection.sendDiagnostics({ uri, diagnostics: [] });
});

// The client reports the content, configuration and built dictionary files that
// change; any of them may change what the server answers.
connection.onDidChangeWatchedFiles(({ changes }) => {
  project.invalidateChangedFiles(changes);
  buildRequestedProjects.clear();
  log('watched files changed — caches invalidated');

  // Diagnostics are only recomputed on open/change, so a key reported as
  // undeclared would stay flagged after its content file (or the built
  // dictionaries) appear. Re-publish for every open document.
  for (const document of documents.all()) {
    scheduleDiagnostics(document);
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
