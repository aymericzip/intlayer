import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Dictionary } from '@intlayer/types/dictionary';
import { Location } from 'vscode-languageserver/node';
import { buildKeyUsagePatterns } from './callers/patterns';
import {
  type CompilerTextMatch,
  collectCompilerTextFields,
  findCompilerTextMatches,
  resolveComponentFilePath,
} from './compilerTextUsage';
import { extractScriptContent } from './extractScript';
import {
  analyzeCompilerTextFieldUsages,
  analyzeFileFieldUsages,
  type FileFieldUsage,
} from './fieldUsage';
import type { OffsetSpan } from './findFieldDeclaration';
import { findFieldUsageSpans, offsetToRange } from './findFieldInFile';
import {
  getFallbackNamespaceUsages,
  mayReadFallbackNamespaces,
} from './resolveDictionaryTarget';
import type { SourceReader } from './sourceReader';
import {
  collectMessageUsages,
  collectNamespaceReferences,
  type MessageUsage,
} from './usageAnalyzer';

/** What a search over the sources of a project reads. */
export type ProjectSources = SourceReader & {
  baseDir: string;
  defaultLocale: string;
  /** Absolute paths of the source files. */
  filePaths: string[];
  /** Built dictionaries registered under a key. */
  getDictionaries: (dictionaryKey: string) => Dictionary[];
};

/** Files read at the same time. */
const FILE_READ_CONCURRENCY = 50;

/**
 * Run `callback` over the source files, a limited number at a time.
 *
 * @returns The results in the order of the files.
 */
const mapSourceFiles = async <TResult>(
  { filePaths, readSource }: ProjectSources,
  callback: (text: string, filePath: string) => TResult | Promise<TResult>
): Promise<TResult[]> => {
  const results: TResult[][] = filePaths.map(() => []);
  let nextIndex = 0;

  const readNextFiles = async (): Promise<void> => {
    while (nextIndex < filePaths.length) {
      const index = nextIndex++;
      const filePath = filePaths[index]!;
      const text = await readSource(filePath);

      if (text) results[index] = [await callback(text, filePath)];
    }
  };

  await Promise.all(
    Array.from(
      { length: Math.min(FILE_READ_CONCURRENCY, filePaths.length) },
      readNextFiles
    )
  );

  return results.flat();
};

const toLocations = (
  text: string,
  filePath: string,
  spans: OffsetSpan[]
): Location[] =>
  spans.map(({ start, end }) =>
    Location.create(
      pathToFileURL(filePath).href,
      offsetToRange(text, start, end)
    )
  );

const getScriptContent = (text: string, filePath: string): string =>
  extractScriptContent(text, extname(filePath).toLowerCase());

/** Whether `fieldPath` is `parentPath` or lies under it. */
const isFieldPathWithin = (
  fieldPath: string[],
  parentPath: string[]
): boolean =>
  parentPath.every((segment, index) => fieldPath[index] === segment);

/** The compiler-extracted strings of a dictionary found in one component. */
type ComponentTextMatches = {
  filePath: string;
  text: string;
  matches: CompilerTextMatch[];
};

/**
 * Where the compiler extracted the fields of `dictionaryKey`: with
 * `saveComponents: false` the components keep their raw strings and never name
 * the dictionary, which only stores their path in `componentFilePath`.
 */
const findCompilerTextUsages = async (
  dictionaryKey: string,
  { baseDir, defaultLocale, getDictionaries, readText }: ProjectSources
): Promise<ComponentTextMatches[]> => {
  const dictionariesByComponent = new Map<string, Dictionary[]>();

  for (const dictionary of getDictionaries(dictionaryKey)) {
    if (!dictionary.componentFilePath) continue;

    dictionariesByComponent.set(dictionary.componentFilePath, [
      ...(dictionariesByComponent.get(dictionary.componentFilePath) ?? []),
      dictionary,
    ]);
  }

  const usages = await Promise.all(
    [...dictionariesByComponent].map(
      async ([
        componentFilePath,
        dictionaries,
      ]): Promise<ComponentTextMatches | null> => {
        const filePath = resolveComponentFilePath(baseDir, componentFilePath);
        const text = await readText(filePath);

        return text === null
          ? null
          : {
              filePath,
              text,
              matches: findCompilerTextMatches(
                text,
                collectCompilerTextFields(dictionaries, defaultLocale)
              ),
            };
      }
    )
  );

  return usages.filter((usage) => usage !== null);
};

/** Usages reading `dictionaryKey` only through i18next's `fallbackNS`. */
const findFallbackUsages = async (
  text: string,
  messageUsages: MessageUsage[],
  dictionaryKey: string,
  { getDictionaries }: ProjectSources
): Promise<MessageUsage[]> =>
  mayReadFallbackNamespaces(text)
    ? getFallbackNamespaceUsages(messageUsages, dictionaryKey, getDictionaries)
    : [];

/**
 * Where a source text calls a caller with `dictionaryKey`. The text patterns
 * also reach the calls of SFC templates; the analysis adds what they cannot
 * see: aliased imports and nested namespaces (`useTranslations('key.sub')`).
 */
export const findKeyUsageSpans = (
  text: string,
  scriptContent: string,
  dictionaryKey: string
): OffsetSpan[] => {
  // Every form ends on the key's closing quote
  const spansByEnd = new Map<number, OffsetSpan>();

  for (const usagePattern of buildKeyUsagePatterns(dictionaryKey)) {
    for (const match of text.matchAll(usagePattern)) {
      const end = match.index + match[0].length;

      if (!spansByEnd.has(end)) {
        spansByEnd.set(end, { start: match.index, end });
      }
    }
  }

  for (const reference of collectNamespaceReferences(scriptContent)) {
    if (
      reference.dictionaryKey === dictionaryKey &&
      !spansByEnd.has(reference.namespaceEnd)
    ) {
      spansByEnd.set(reference.namespaceEnd, {
        start: reference.calleeStart,
        end: reference.namespaceEnd,
      });
    }
  }

  return [...spansByEnd.values()].sort(
    (first, second) => first.start - second.start
  );
};

/** Every place of the project calling a caller with `dictionaryKey`. */
export const findKeyUsageLocations = async (
  dictionaryKey: string,
  sources: ProjectSources
): Promise<Location[]> => {
  const callLocations = await mapSourceFiles(sources, (text, filePath) =>
    text.includes(dictionaryKey)
      ? toLocations(
          text,
          filePath,
          findKeyUsageSpans(
            text,
            getScriptContent(text, filePath),
            dictionaryKey
          )
        )
      : []
  );
  const compilerUsages = await findCompilerTextUsages(dictionaryKey, sources);

  return [
    ...callLocations.flat(),
    ...compilerUsages.flatMap(({ text, filePath, matches }) =>
      toLocations(text, filePath, matches)
    ),
  ];
};

/**
 * Every place of the project reading the field at `fieldPath` of
 * `dictionaryKey`: through a caller, a compiler-extracted string, or
 * i18next's `fallbackNS`.
 *
 * @param fieldPath - Property names from the content root to the field.
 */
export const findFieldUsageLocations = async (
  dictionaryKey: string,
  fieldPath: string[],
  sources: ProjectSources
): Promise<Location[]> => {
  const usageLocations = await mapSourceFiles(
    sources,
    async (text, filePath) => {
      // Pre-filter before parsing: the dictionary key, and every segment of
      // the path unless a runtime key may read it (`errors[error.code]` never
      // spells the leaf).
      const spellsPath = fieldPath.every((segment) => text.includes(segment));
      const mayReadDirectly =
        text.includes(dictionaryKey) && (spellsPath || text.includes('['));
      const mayReadThroughFallback =
        spellsPath && mayReadFallbackNamespaces(text);

      if (!mayReadDirectly && !mayReadThroughFallback) {
        return { direct: [], fallback: [] };
      }

      const scriptContent = getScriptContent(text, filePath);
      const fallbackUsages = mayReadThroughFallback
        ? await findFallbackUsages(
            text,
            collectMessageUsages(scriptContent),
            dictionaryKey,
            sources
          )
        : [];

      return {
        direct: toLocations(
          text,
          filePath,
          mayReadDirectly
            ? findFieldUsageSpans(scriptContent, dictionaryKey, fieldPath)
            : []
        ),
        fallback: toLocations(
          text,
          filePath,
          fallbackUsages.filter((usage) =>
            isFieldPathWithin(usage.fieldPath, fieldPath)
          )
        ),
      };
    }
  );
  const compilerUsages = await findCompilerTextUsages(dictionaryKey, sources);

  return [
    ...usageLocations.flatMap(({ direct }) => direct),
    ...compilerUsages.flatMap(({ text, filePath, matches }) =>
      toLocations(
        text,
        filePath,
        matches.filter(({ field }) =>
          isFieldPathWithin(field.fieldPath, fieldPath)
        )
      )
    ),
    ...usageLocations.flatMap(({ fallback }) => fallback),
  ];
};

/**
 * The fields of `dictionaryKey` each source file reads, i18next `fallbackNS`
 * reads and compiler-extracted strings included.
 */
export const scanDictionaryUsages = async (
  dictionaryKey: string,
  sources: ProjectSources
): Promise<FileFieldUsage[]> => {
  const fileUsages = await mapSourceFiles(sources, async (text, filePath) => {
    // Cheap pre-filter before parsing
    if (!text.includes(dictionaryKey) && !mayReadFallbackNamespaces(text)) {
      return null;
    }

    const scriptContent = getScriptContent(text, filePath);
    const messageUsages = collectMessageUsages(scriptContent);

    return analyzeFileFieldUsages(
      scriptContent,
      dictionaryKey,
      messageUsages,
      await findFallbackUsages(text, messageUsages, dictionaryKey, sources)
    );
  });
  const compilerUsages = await findCompilerTextUsages(dictionaryKey, sources);

  return [
    ...fileUsages,
    ...compilerUsages.map(({ matches }) =>
      analyzeCompilerTextFieldUsages(
        matches.map(({ field, start, end }) => ({
          dottedKey: field.fieldPath.join('.'),
          start,
          end,
        }))
      )
    ),
  ].filter((usage) => usage !== null);
};
