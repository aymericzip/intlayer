import { basename, dirname, extname, relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize } from '@intlayer/config/logger';
import { assertPathWithin, parseStringPattern } from '@intlayer/config/utils';
import { getUnmergedDictionaries } from '@intlayer/dictionaries-entry/unmerged';
import {
  type Format,
  getExtensionFromFormat,
  getFormatFromExtension,
  resolveRelativePath,
} from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, Fill } from '@intlayer/types/dictionary';
import type {
  FilePathPattern,
  FilePathPatternContext,
  FilePathPatternFunction,
} from '@intlayer/types/filePathPattern';
import { extractDictionaryKey } from './extractDictionaryKey';
import {
  getModuleScopeBaseKey,
  isModuleScopeDictionaryKey,
  MODULE_SCOPE_FILE_SUFFIX,
} from './moduleScopeKey';

export const getOutput = (
  configuration: IntlayerConfig,
  locale?: Locale
): FilePathPatternFunction | false => {
  const output = configuration.compiler?.output as Fill | undefined;

  if (output === undefined || output === null) {
    throw new Error(
      `No output configuration found. Add a ${colorize('compiler.output', ANSIColors.BLUE)} in your configuration.`
    );
  }

  if (output === false) return false;

  // Object per-locale record: look up the entry for the given locale
  if (typeof output === 'object' && typeof output !== 'function') {
    const entry = locale
      ? (output as Record<string, boolean | FilePathPattern>)[locale]
      : undefined;
    if (entry === false) return false;
    if (entry === undefined || entry === true) {
      throw new Error(
        `No output pattern configured for locale "${locale}" in compiler.output.`
      );
    }
    return typeof entry === 'string'
      ? (context: FilePathPatternContext) =>
          parseStringPattern(entry as string, context)
      : (entry as FilePathPatternFunction);
  }

  if (typeof output === 'string') {
    return (context: FilePathPatternContext) =>
      parseStringPattern(output, context);
  }

  if (typeof output === 'function') {
    return output as FilePathPatternFunction;
  }

  throw new Error(
    `No output configuration found. Add a ${colorize('compiler.output', ANSIColors.BLUE)} in your configuration.`
  );
};

/**
 * Gives a module-scope dictionary its own file name when the output pattern
 * would place it in the same file as the component dictionary it pairs with
 * (a pattern built from `fileName` rather than `key`).
 */
const separateModuleScopeFile = async (
  pattern: FilePathPatternFunction,
  context: FilePathPatternContext
): Promise<FilePathPatternContext> => {
  if (!isModuleScopeDictionaryKey(context.key)) return context;

  const [moduleScopePath, componentPath] = await Promise.all([
    pattern(context),
    pattern({ ...context, key: getModuleScopeBaseKey(context.key) }),
  ]);

  if (moduleScopePath !== componentPath) return context;

  return {
    ...context,
    fileName: `${context.fileName}${MODULE_SCOPE_FILE_SUFFIX}`,
    componentFileName: `${context.componentFileName}${MODULE_SCOPE_FILE_SUFFIX}`,
  };
};

export type ResolveContentFilePaths = {
  absolutePath: string;
  relativePath: string;
  isPerLocale: boolean;
};

/**
 * Resolves the paths for the content files associated with a component.
 * Checks for existing dictionaries first.
 */
export const resolveContentFilePaths = async (
  filePath: string,
  componentKey: string,
  configuration: IntlayerConfig,
  locale?: Locale,
  format?: Format,
  /** Already loaded unmerged dictionaries, read from disk when omitted. */
  loadedUnmergedDictionaries?: Record<string, Dictionary[]>
): Promise<ResolveContentFilePaths> => {
  const { baseDir } = configuration.system;
  const { defaultLocale } = configuration.internationalization;

  const unmergedDictionaries: Record<string, Dictionary[] | undefined> =
    loadedUnmergedDictionaries ?? getUnmergedDictionaries(configuration) ?? {};
  const existingDicts = unmergedDictionaries[componentKey]
    ?.filter(
      (dictionary) =>
        // Remove remote dictionaries (Fix: Check for !== instead of ===)
        dictionary.location !== 'remote'
    )
    .filter(
      (dictionary) =>
        // Check for first locale dictionary sorted by priority that include the targeted locale
        dictionary.locale === undefined ||
        dictionary.locale === (locale ?? defaultLocale)
    );

  const matchingExistingDict = format
    ? existingDicts?.find(
        (d) =>
          d.filePath && getFormatFromExtension(extname(d.filePath)) === format
      )
    : existingDicts?.[0];

  if (matchingExistingDict?.filePath) {
    const existingPath = matchingExistingDict.filePath;
    const resolvedAbsolutePath = resolve(baseDir, existingPath);

    assertPathWithin(resolvedAbsolutePath, baseDir);

    return {
      absolutePath: resolvedAbsolutePath,
      relativePath: relative(baseDir, resolvedAbsolutePath),
      // An existing per-locale file must keep merging as per-locale
      isPerLocale: typeof matchingExistingDict.locale === 'string',
    };
  }

  const output = configuration.compiler?.output as Fill | undefined;
  const isObjectOutput =
    typeof output === 'object' &&
    output !== null &&
    typeof output !== 'function';

  // Build shared context (used for both object and scalar output paths)
  const extension = extname(
    filePath
  ) as FilePathPatternContext['componentExtension'];
  const componentName = basename(filePath, extension);
  const uncapitalizedName =
    componentName.charAt(0).toLowerCase() + componentName.slice(1);
  const componentFormat = getFormatFromExtension(
    extension!
  ) as FilePathPatternContext['componentFormat'];

  const targetLocale = (locale ?? defaultLocale) as Locale;
  const targetFormatExtension = format
    ? getExtensionFromFormat(format)
    : undefined;
  const targetExtension = targetFormatExtension
    ? (configuration.content?.fileExtensions?.find((ext) =>
        ext.endsWith(targetFormatExtension)
      ) ?? targetFormatExtension)
    : (configuration.content?.fileExtensions?.[0] ?? '.ts');

  const context: FilePathPatternContext = {
    key: componentKey,
    componentDirPath: relative(baseDir, dirname(filePath)),
    componentFileName: componentName,
    fileName: uncapitalizedName,
    componentFormat,
    componentExtension: extension,
    format: format ?? componentFormat!,
    locale: targetLocale,
    extension: targetExtension,
  };

  // Object output: each locale has its own pattern → always per-locale
  if (isObjectOutput) {
    const pattern = getOutput(configuration, targetLocale);
    if (pattern === false) {
      throw new Error(
        `compiler.output is disabled for locale "${targetLocale}".`
      );
    }
    const rawAbsolutePath = await pattern(
      await separateModuleScopeFile(pattern, context)
    );
    const absolutePath = resolveRelativePath(
      rawAbsolutePath,
      filePath,
      baseDir
    );
    return {
      absolutePath,
      relativePath: relative(baseDir, absolutePath),
      isPerLocale: true,
    };
  }

  // Scalar string/function output: detect per-locale via dummy locale probe
  const pattern = getOutput(configuration);
  if (pattern === false) {
    throw new Error(
      `No output configuration found. Add a ${colorize('compiler.output', ANSIColors.BLUE)} in your configuration.`
    );
  }

  const outputContext = await separateModuleScopeFile(pattern, {
    ...context,
    locale: defaultLocale,
  });

  const rawAbsolutePath = await pattern(outputContext);

  // Apply the resolution rules
  const absolutePath = resolveRelativePath(rawAbsolutePath, filePath, baseDir);

  const localeIdentifier = '###########locale###########' as Locale;

  const rawPerLocalePath = await pattern({
    ...outputContext,
    locale: localeIdentifier,
  });
  const isPerLocale = rawPerLocalePath.includes(localeIdentifier);

  return {
    absolutePath,
    relativePath: relative(baseDir, absolutePath),
    isPerLocale,
  };
};

export type ExtractDictionaryInfoOptions = {
  configuration?: IntlayerConfig;
};

/**
 * Extracts the dictionary key and dictionary file path for a given component file.
 */
export const extractDictionaryInfo = async (
  filePath: string,
  fileText: string,
  configuration: IntlayerConfig,
  format?: Format
): Promise<
  {
    dictionaryKey: string;
  } & ResolveContentFilePaths
> => {
  const dictionaryKey = extractDictionaryKey(filePath, fileText);

  const resolvedPaths = await resolveContentFilePaths(
    filePath,
    dictionaryKey,
    configuration,
    undefined,
    format
  );

  return {
    dictionaryKey,
    ...resolvedPaths,
  };
};
