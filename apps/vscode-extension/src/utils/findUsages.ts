import { dirname, extname, resolve } from 'node:path';
import {
  ALL_FIELDS_USED,
  analyzeCompilerTextFieldUsages,
  analyzeFileFieldUsages,
  collectCompilerTextFields,
  collectMessageUsages,
  extractScriptContent,
  type FileFieldUsage,
  findCompilerTextMatches,
  getFallbackNamespaceUsages,
  mayReadFallbackNamespaces,
  resolveComponentFilePath,
  type TextSpan,
  UNTRACKED_FIELDS,
} from '@intlayer/lsp/utils';
import type { Dictionary } from '@intlayer/types';
import fg from 'fast-glob';
import { Range, Uri, workspace } from 'vscode';
import { inlineAngularTemplates } from './angularTemplate';
import {
  getCachedConfig,
  getCachedUnmergedDictionaries,
} from './intlayerCache';
import { createOffsetToPosition } from './textPosition';

export { ALL_FIELDS_USED, UNTRACKED_FIELDS };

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
      const fileUsage = analyzeFileFieldUsages(
        scriptContent,
        dictionaryKey,
        messageUsages,
        fallbackUsages
      );

      if (fileUsage) {
        usageLocations.push(toUsageLocation(scriptContent, fileUsage, fileUri));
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
  const fileUsage = analyzeCompilerTextFieldUsages(fieldSpans);

  return fileUsage ? toUsageLocation(text, fileUsage, fileUri) : null;
};

/** A file's field usage, its offsets turned into editor ranges. */
const toUsageLocation = (
  text: string,
  {
    keysUsed,
    keyLocations,
    dynamicAccessLocations,
    firstUsage,
  }: FileFieldUsage,
  fileUri: Uri
): UsageLocation => {
  const offsetToPosition = createOffsetToPosition(text);
  const toRange = ({ start, end }: TextSpan): Range => {
    const startPosition = offsetToPosition(start);
    const endPosition = offsetToPosition(end);

    return new Range(
      startPosition.line,
      startPosition.character,
      endPosition.line,
      endPosition.character
    );
  };
  const toRanges = (spansByKey: Map<string, TextSpan[]>) =>
    new Map([...spansByKey].map(([key, spans]) => [key, spans.map(toRange)]));

  return {
    uri: fileUri,
    range: toRange(firstUsage),
    keysUsed,
    keyLocations: toRanges(keyLocations),
    dynamicAccessLocations: toRanges(dynamicAccessLocations),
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
