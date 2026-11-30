import { dirname, extname, resolve } from 'node:path';
import {
  collectCallerBindings,
  collectCompilerTextFields,
  collectMessageUsages,
  findCompilerTextMatches,
  getFallbackNamespaceUsages,
  isFallbackNamespaceLibrary,
  type MessageUsage,
  mayReadFallbackNamespaces,
  resolveComponentFilePath,
} from '@intlayer/lsp/utils';
import type { Dictionary } from '@intlayer/types';
import fg from 'fast-glob';
import { Range, Uri, workspace } from 'vscode';
import { inlineAngularTemplates } from './angularTemplate';
import { extractScriptContent } from './extractScript';
import {
  getCachedConfig,
  getCachedUnmergedDictionaries,
} from './intlayerCache';
import { createOffsetToPosition } from './textPosition';

/** Usage marker: field usage cannot be tracked, every field may be read. */
export const ALL_FIELDS_USED = '__ALL__';

/**
 * Usage marker: the dictionary is read, but the analyzer lost track of its
 * fields (e.g. the result is cast or passed through untraced code).
 */
export const UNTRACKED_FIELDS = '__UNTRACKED__';

export interface UsageLocation {
  uri: Uri;
  range: Range;
  keysUsed: Set<string>;
  keyLocations: Map<string, Range[]>;
  /**
   * Reads with a runtime key (`errors[error.code]`) per parent dotted path,
   * `''` for the content root: any field below may be read there.
   */
  dynamicAccessLocations: Map<string, Range[]>;
}

/**
 * Script content of a source file, Angular component templates (inline or
 * `templateUrl`) rewritten into expressions the analyzer can trace.
 */
const extractScriptContentWithAngularTemplate = async (
  text: string,
  fileUri: Uri
): Promise<string> => {
  const extension = extname(fileUri.fsPath).toLowerCase();
  const scriptContent = extractScriptContent(text, extension);

  if (extension !== '.ts') return scriptContent;

  return inlineAngularTemplates(scriptContent, async (templateUrl) => {
    try {
      return new TextDecoder('utf-8').decode(
        await workspace.fs.readFile(
          Uri.file(resolve(dirname(fileUri.fsPath), templateUrl))
        )
      );
    } catch {
      return null;
    }
  });
};

/**
 * Source files of the project: those matched by the build traverse and
 * compiler transform patterns, across the base and code directories, content
 * declaration files excluded.
 */
export const listProjectSourceFiles = async (
  projectDir: string
): Promise<Uri[]> => {
  const { build, compiler, content, system } =
    await getCachedConfig(projectDir);

  const patterns = [
    ...[build.traversePattern ?? []].flat(),
    ...[compiler.transformPattern ?? []].flat(),
  ].filter((pattern): pattern is string => typeof pattern === 'string');

  const includePatterns = patterns.filter(
    (pattern) => !pattern.startsWith('!')
  );
  const ignorePatterns = [
    ...patterns
      .filter((pattern) => pattern.startsWith('!'))
      .map((pattern) => pattern.slice(1)),
    ...(content.fileExtensions ?? []).map((extension) => `**/*${extension}`),
  ];

  const searchRoots = new Set(
    [system.baseDir, ...(content.codeDir ?? [])].map((directory) =>
      resolve(directory)
    )
  );
  const filePaths = new Set<string>();

  for (const searchRoot of searchRoots) {
    const matchedPaths = await fg(includePatterns, {
      cwd: searchRoot,
      ignore: ignorePatterns,
      absolute: true,
      dot: false,
    });

    for (const filePath of matchedPaths) filePaths.add(filePath);
  }

  return [...filePaths].map((filePath) => Uri.file(filePath));
};

/** Files read in parallel while scanning the project. */
const FILE_READ_CONCURRENCY = 10;

/**
 * Every source file of the project using `dictionaryKey`, with the fields it
 * reads — including keys read through i18next's `fallbackNS` (missing from the
 * namespace they name, declared in `dictionaryKey`). Scans the files matched
 * by the build traverse / compiler patterns.
 */
export const findUsagesOfDictionary = async (
  projectDir: string,
  dictionaryKey: string
): Promise<UsageLocation[]> => {
  const relevantFiles = await listProjectSourceFiles(projectDir);
  const configuration = await getCachedConfig(projectDir);

  // Built dictionaries read during this scan by the fallback checks
  const loadedDictionaries = new Map<string, Promise<Dictionary[]>>();
  const loadDictionaries = (loadedKey: string): Promise<Dictionary[]> => {
    let dictionaries = loadedDictionaries.get(loadedKey);

    if (!dictionaries) {
      dictionaries = getCachedUnmergedDictionaries(
        configuration,
        loadedKey
      ).then((loaded) => loaded ?? []);
      loadedDictionaries.set(loadedKey, dictionaries);
    }

    return dictionaries;
  };

  const usageLocations: UsageLocation[] = [];

  const analyzeFile = async (fileUri: Uri): Promise<void> => {
    try {
      const text = new TextDecoder('utf-8').decode(
        await workspace.fs.readFile(fileUri)
      );
      const mayReadThroughFallback = mayReadFallbackNamespaces(text);

      // Cheap pre-filter before parsing
      if (!text.includes(dictionaryKey) && !mayReadThroughFallback) return;

      const scriptContent = await extractScriptContentWithAngularTemplate(
        text,
        fileUri
      );
      const messageUsages = collectMessageUsages(scriptContent);
      const fallbackUsages = mayReadThroughFallback
        ? await getFallbackNamespaceUsages(
            messageUsages,
            dictionaryKey,
            loadDictionaries
          )
        : [];
      const fileUsage = analyzeFileForUsages(
        scriptContent,
        dictionaryKey,
        messageUsages,
        fallbackUsages
      );

      if (fileUsage) {
        usageLocations.push({ uri: fileUri, ...fileUsage });
      }
    } catch (error) {
      console.error(`Error parsing ${fileUri.fsPath}`, error);
    }
  };

  for (
    let index = 0;
    index < relevantFiles.length;
    index += FILE_READ_CONCURRENCY
  ) {
    await Promise.all(
      relevantFiles.slice(index, index + FILE_READ_CONCURRENCY).map(analyzeFile)
    );
  }

  for (const compilerUsage of await findCompilerTextUsagesOfDictionary(
    projectDir,
    dictionaryKey
  )) {
    const existingUsage = usageLocations.find(
      (usage) => usage.uri.fsPath === compilerUsage.uri.fsPath
    );

    if (!existingUsage) {
      usageLocations.push(compilerUsage);
      continue;
    }

    for (const key of compilerUsage.keysUsed) existingUsage.keysUsed.add(key);

    for (const [key, ranges] of compilerUsage.keyLocations) {
      existingUsage.keyLocations.set(key, [
        ...(existingUsage.keyLocations.get(key) ?? []),
        ...ranges,
      ]);
    }
  }

  return usageLocations;
};

/**
 * Usages of a compiler-generated dictionary (`compiler.saveComponents:
 * false`): its component keeps the raw strings and never names the
 * dictionary, so each field is located by its source-locale text in the file
 * named by `componentFilePath`.
 */
const findCompilerTextUsagesOfDictionary = async (
  projectDir: string,
  dictionaryKey: string
): Promise<UsageLocation[]> => {
  const configuration = await getCachedConfig(projectDir);
  const dictionaries =
    (await getCachedUnmergedDictionaries(configuration, dictionaryKey)) ?? [];

  const dictionariesByComponent = new Map<string, Dictionary[]>();

  for (const dictionary of dictionaries) {
    if (!dictionary.componentFilePath) continue;

    dictionariesByComponent.set(dictionary.componentFilePath, [
      ...(dictionariesByComponent.get(dictionary.componentFilePath) ?? []),
      dictionary,
    ]);
  }

  const usages = await Promise.all(
    [...dictionariesByComponent].map(
      async ([componentFilePath, componentDictionaries]) => {
        const fileUri = Uri.file(
          resolveComponentFilePath(
            configuration.system.baseDir,
            componentFilePath
          )
        );

        try {
          const text = new TextDecoder('utf-8').decode(
            await workspace.fs.readFile(fileUri)
          );
          const fields = collectCompilerTextFields(
            componentDictionaries,
            configuration.internationalization.defaultLocale
          );

          return analyzeCompilerTextUsages(
            text,
            findCompilerTextMatches(text, fields).map((match) => ({
              dottedKey: match.field.fieldPath.join('.'),
              start: match.start,
              end: match.end,
            })),
            fileUri
          );
        } catch {
          // Component deleted or moved since the dictionary was built
          return null;
        }
      }
    )
  );

  return usages.filter((usage): usage is UsageLocation => usage !== null);
};

/** Usage location of the given field spans, `null` when there are none. */
const analyzeCompilerTextUsages = (
  text: string,
  fieldSpans: { dottedKey: string; start: number; end: number }[],
  fileUri: Uri
): UsageLocation | null => {
  if (fieldSpans.length === 0) return null;

  const offsetToPosition = createOffsetToPosition(text);
  const offsetsToRange = (start: number, end: number): Range => {
    const startPosition = offsetToPosition(start);
    const endPosition = offsetToPosition(end);

    return new Range(
      startPosition.line,
      startPosition.character,
      endPosition.line,
      endPosition.character
    );
  };

  const keysUsed = new Set<string>();
  const keyLocations = new Map<string, Range[]>();

  for (const { dottedKey, start, end } of fieldSpans) {
    const parts = dottedKey.split('.');

    for (let index = 1; index <= parts.length; index++) {
      keysUsed.add(parts.slice(0, index).join('.'));
    }

    keyLocations.set(dottedKey, [
      ...(keyLocations.get(dottedKey) ?? []),
      offsetsToRange(start, end),
    ]);
  }

  const firstSpan = [...fieldSpans].sort(
    (first, second) => first.start - second.start
  )[0]!;

  return {
    uri: fileUri,
    range: offsetsToRange(firstSpan.start, firstSpan.end),
    keysUsed,
    keyLocations,
    dynamicAccessLocations: new Map(),
  };
};

/**
 * Analyse one file's script content for usages of `targetKey`, using the
 * registry-driven analyzer from `@intlayer/lsp` (covers useIntlayer member
 * chains and every compat form: t() calls, formatMessage, JSX components,
 * lingui tagged templates).
 *
 * Returned markers:
 *  - dotted field keys (+ parent prefixes) with precise ranges
 *  - `__ALL__` when field usage cannot be fully tracked (variable escapes,
 *    translator functions that may be forwarded or used in templates)
 *  - `__UNTRACKED__` when the dictionary is referenced without any
 *    trackable binding (e.g. `getIntlayer('key') as Section`)
 *
 * @param messageUsages - Every usage of the file.
 * @param fallbackUsages - Usages re-targeted at `targetKey` because their key
 * is only declared there (i18next `fallbackNS`).
 */
const analyzeFileForUsages = (
  scriptContent: string,
  targetKey: string,
  messageUsages: MessageUsage[],
  fallbackUsages: MessageUsage[]
): {
  range: Range;
  keysUsed: Set<string>;
  keyLocations: Map<string, Range[]>;
  dynamicAccessLocations: Map<string, Range[]>;
} | null => {
  const usages = [
    ...messageUsages.filter((usage) => usage.dictionaryKey === targetKey),
    ...fallbackUsages,
  ].sort((first, second) => first.start - second.start);

  if (usages.length === 0) return null;

  const keysUsed = new Set<string>();
  const keyLocations = new Map<string, Range[]>();
  const dynamicAccessLocations = new Map<string, Range[]>();

  const offsetToPosition = createOffsetToPosition(scriptContent);
  const offsetsToRange = (start: number, end: number): Range => {
    const startPosition = offsetToPosition(start);
    const endPosition = offsetToPosition(end);
    return new Range(
      startPosition.line,
      startPosition.character,
      endPosition.line,
      endPosition.character
    );
  };

  const addLocation = (dottedKey: string, start: number, end: number) => {
    keysUsed.add(dottedKey);

    const parts = dottedKey.split('.');
    for (let i = 1; i < parts.length; i++) {
      keysUsed.add(parts.slice(0, i).join('.'));
    }

    const range = offsetsToRange(start, end);
    const list = keyLocations.get(dottedKey) ?? [];
    list.push(range);
    keyLocations.set(dottedKey, list);
  };

  let hasFieldUsage = false;

  for (const usage of usages) {
    if (usage.kind === 'namespace') continue;

    if (usage.dynamicAccess) {
      const parentKey = usage.fieldPath.join('.');

      dynamicAccessLocations.set(parentKey, [
        ...(dynamicAccessLocations.get(parentKey) ?? []),
        offsetsToRange(usage.dynamicAccess.start, usage.dynamicAccess.end),
      ]);
      hasFieldUsage = true;

      // `content[key]`: every field may be read, but none is known to be
      if (usage.fieldPath.length === 0) continue;
    }

    if (usage.fieldPath.length === 0) {
      // Bare reference to the whole content object — the variable escapes,
      // any field may be read.
      keysUsed.add(ALL_FIELDS_USED);
      continue;
    }

    hasFieldUsage = true;

    // Member chains anchor on the leaf property; other usages on their span.
    const leafSpan = usage.fieldSpans?.[usage.fieldSpans.length - 1];
    const start =
      usage.kind === 'member' && leafSpan ? leafSpan.start : usage.start;
    const end = usage.kind === 'member' && leafSpan ? leafSpan.end : usage.end;

    addLocation(usage.fieldPath.join('.'), start, end);
  }

  const fileBindings = collectCallerBindings(scriptContent);
  const bindings = fileBindings.filter(
    (binding) => binding.dictionaryKey === targetKey
  );

  // Translator functions (t) may be forwarded, called with dynamic keys or
  // used inside stripped template regions — stay conservative. The same holds
  // for an i18next translator whose keys fall back to this dictionary.
  const hasFallbackTranslator =
    fallbackUsages.length > 0 &&
    fileBindings.some(
      (binding) =>
        binding.bindingKind === 'translator' &&
        isFallbackNamespaceLibrary(binding.library)
    );

  if (
    hasFallbackTranslator ||
    bindings.some((binding) => binding.bindingKind === 'translator')
  ) {
    keysUsed.add(ALL_FIELDS_USED);
  }

  if (!hasFieldUsage && keysUsed.size === 0) {
    // Content binding without any tracked field usage: the usages are likely
    // in a stripped template region (Vue/Svelte) — don't flag fields unused.
    // Without any binding, the field reads cannot be traced.
    keysUsed.add(bindings.length > 0 ? ALL_FIELDS_USED : UNTRACKED_FIELDS);
  }

  const firstUsage = usages[0]!;

  return {
    range: offsetsToRange(firstUsage.start, firstUsage.end),
    keysUsed,
    keyLocations,
    dynamicAccessLocations,
  };
};

/**
 * Scan results per `${projectDir}:${dictionaryKey}`. Cleared by the workspace
 * watchers when a source file is saved, created, deleted or renamed; the
 * `maxAge` of each caller bounds staleness from edits made outside VS Code.
 */
const usageCache = new Map<
  string,
  { timestamp: number; usages: UsageLocation[] }
>();

/**
 * `findUsagesOfDictionary`, reusing a scan younger than `maxAge` — a project
 * scan reads every source file.
 *
 * @param maxAge - Maximum age of a reused scan, in milliseconds.
 */
export const findCachedUsagesOfDictionary = async (
  projectDir: string,
  dictionaryKey: string,
  maxAge: number
): Promise<UsageLocation[]> => {
  const cacheKey = `${projectDir}:${dictionaryKey}`;
  const cached = usageCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < maxAge) {
    return cached.usages;
  }

  const usages = await findUsagesOfDictionary(projectDir, dictionaryKey);

  usageCache.set(cacheKey, { timestamp: Date.now(), usages });

  return usages;
};

export const clearUsageCache = (): void => {
  usageCache.clear();
};
