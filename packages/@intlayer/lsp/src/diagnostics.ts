import { extname, isAbsolute, join } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  type Diagnostic,
  DiagnosticSeverity,
  DiagnosticTag,
} from 'vscode-languageserver/node';
import { findDictionaryKeyDeclaration } from './dictionaryKeyOccurrences';
import { extractScriptContent } from './extractScript';
import {
  collectContentFieldSpans,
  type FileFieldUsage,
  findUnreadContentFields,
} from './fieldUsage';
import { type OffsetSpan, SCRIPT_EXTENSIONS } from './findFieldDeclaration';
import { offsetToRange } from './findFieldInFile';
import { parseText } from './oxcUtils';
import type { NamespaceReference } from './usageAnalyzer';

const SOURCE = 'intlayer';

/**
 * Whether a script cannot be parsed, as while a line is being typed. Its
 * diagnostics are then unknown: the published ones should stay, rather than
 * vanish and come back between two keystrokes.
 */
export const isUnparsableScript = (
  text: string,
  absolutePath: string
): boolean => {
  const extension = extname(absolutePath).toLowerCase();

  return (
    SCRIPT_EXTENSIONS.has(extension) &&
    parseText(extractScriptContent(text, extension)) === null
  );
};

/** A warning per call naming a dictionary no content file declares. */
export const computeUndeclaredKeyDiagnostics = (
  text: string,
  references: NamespaceReference[],
  declaredKeys: ReadonlySet<string>
): Diagnostic[] =>
  references
    .filter(({ dictionaryKey }) => !declaredKeys.has(dictionaryKey))
    .map(({ dictionaryKey, namespaceStart, namespaceEnd }) => ({
      range: offsetToRange(text, namespaceStart, namespaceEnd),
      severity: DiagnosticSeverity.Warning,
      source: SOURCE,
      message: `Dictionary key "${dictionaryKey}" is not declared in any content file`,
    }));

/** A faded hint: the editor greys the span out as unused code. */
const createUnusedDiagnostic = (
  text: string,
  { start, end }: OffsetSpan,
  message: string
): Diagnostic => ({
  range: offsetToRange(text, start, end),
  severity: DiagnosticSeverity.Hint,
  tags: [DiagnosticTag.Unnecessary],
  source: SOURCE,
  message,
});

type UnusedContentOptions = {
  config: Pick<IntlayerConfig, 'compiler' | 'system'>;
  /** Built dictionaries registered under a key. */
  getDictionaries: (dictionaryKey: string) => Dictionary[];
  /** The fields each source file reads from a dictionary. */
  getUsages: (dictionaryKey: string) => Promise<FileFieldUsage[]>;
};

/**
 * In a content file: the dictionary key when no source file reads the
 * dictionary, and each field no source file reads. Fields that may be read
 * (runtime keys, untraceable reads) are left alone.
 */
export const computeUnusedContentDiagnostics = async (
  text: string,
  absolutePath: string,
  { config, getDictionaries, getUsages }: UnusedContentOptions
): Promise<Diagnostic[]> => {
  const declaration = findDictionaryKeyDeclaration(text, absolutePath);

  if (!declaration) return [];

  const { dictionaryKey } = declaration;
  const dictionaries = getDictionaries(dictionaryKey);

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

  const usages = await getUsages(dictionaryKey);

  if (usages.length > 0) {
    return findUnreadContentFields(
      collectContentFieldSpans(text, extname(absolutePath).toLowerCase()),
      usages
    )
      .filter(({ reason }) => reason.kind === 'unused')
      .map(({ field }) =>
        createUnusedDiagnostic(
          text,
          field,
          `Field "${field.dottedKey}" is not used in the project`
        )
      );
  }

  const ownPath = normalizePath(absolutePath);
  const hasOtherDeclaration = dictionaries.some(
    ({ location, filePath }) =>
      location === 'remote' ||
      (filePath &&
        normalizePath(
          isAbsolute(filePath)
            ? filePath
            : join(config.system.baseDir, filePath)
        ) !== ownPath)
  );

  // Another declaration of the key may be the one in use
  return hasOtherDeclaration
    ? []
    : [
        createUnusedDiagnostic(
          text,
          declaration,
          `Dictionary "${dictionaryKey}" is never used in the project`
        ),
      ];
};
