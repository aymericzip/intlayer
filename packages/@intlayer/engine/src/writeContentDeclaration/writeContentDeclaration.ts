import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import {
  assertPathInProject,
  assertPathWithin,
  getDeclarationSuffixes,
  normalizePath,
} from '@intlayer/config/utils';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { getCatalogFile } from '../catalog/listCatalogFiles';
import { updateCatalogFile } from '../catalog/updateCatalogFile';
import {
  getNewDictionaryFile,
  getTranslationFiles,
} from '../contentRules/contentLocation';
import { findRuleForContentFile } from '../contentRules/findContentRule';
import { resolveContentRules } from '../contentRules/resolveContentRules';
import { runFormatCommand } from '../detectFormatCommand';
import { isEmptyContent } from '../utils/isEmptyContent';
import { readDictionariesFromDisk } from '../utils/readDictionariesFromDisk';
import type { DictionaryStatus } from './dictionaryStatus';
import { formatContentDeclaration } from './renderContentDeclaration';
import { transformJSONFile } from './transformJSONFile';
import { writeJSFile } from './writeJSFile';
import { writeMarkdownFile } from './writeMarkdownFile';
import { writeYamlFile } from './writeYamlFile';

type WriteContentDeclarationOptions = {
  /**
   * Directory of the dictionaries no file declares yet. Default: the files of
   * a content rule without `code`, `intlayer-dictionaries` otherwise.
   */
  newDictionariesPath?: string;
  localeList?: LocalesValues[];
  fallbackLocale?: Locale;
  /**
   * Skip the project formatter after writing. A formatter call spawns a
   * process synchronously, which dominates bulk writes (compiler builds).
   */
  skipFormat?: boolean;
  /**
   * Already loaded unmerged dictionaries, to avoid reading every dictionary
   * from disk on each write.
   */
  unmergedDictionaries?: Record<string, Dictionary[]>;
};

const DEFAULT_NEW_DICTIONARIES_PATH = 'intlayer-dictionaries';

/**
 * Writes a dictionary to a message file, each locale of a multilingual one to
 * the file of this locale. Only the messages that changed are.
 */
const writeCatalogDictionary = async (
  dictionary: Dictionary,
  filePath: string,
  configuration: IntlayerConfig,
  { localeList }: Pick<WriteContentDeclarationOptions, 'localeList'>
): Promise<boolean> => {
  const rules = await resolveContentRules(configuration);
  const file = getCatalogFile(filePath, rules, configuration)!;
  const otherLocales = (
    localeList ?? configuration.internationalization.locales
  ).filter((locale) => locale !== file.locale) as Locale[];

  // A dictionary with a locale only holds the content of its file
  const otherFiles =
    dictionary.locale || !file.contentPath.isPerLocale
      ? []
      : await getTranslationFiles(
          { key: dictionary.key, filePath },
          otherLocales,
          configuration
        );
  const files = [
    file,
    ...otherFiles.flatMap((translationFile) => {
      const catalogFile = getCatalogFile(
        translationFile.filePath,
        rules,
        configuration
      );

      return catalogFile ? [catalogFile] : [];
    }),
  ];

  const areWritten = await Promise.all(
    files.map(async (catalogFile) => {
      const { content } = getPerLocaleDictionary(
        dictionary,
        catalogFile.locale
      );

      // A locale without content has nothing to say about its file
      if (catalogFile !== file && isEmptyContent(content)) return false;

      // The deprecated plugins could write anywhere
      if (!catalogFile.rule.plugin) {
        assertPathInProject(catalogFile.filePath, configuration);
      }

      return await updateCatalogFile(
        catalogFile,
        [{ key: dictionary.key, content }],
        configuration
      );
    })
  );

  return areWritten.some(Boolean);
};

/** Files of a dictionary that has none yet. */
const getNewFilePath = async (
  { key, locale }: Dictionary,
  configuration: IntlayerConfig,
  newDictionariesPath: string | undefined
): Promise<string> => {
  const rulePath =
    newDictionariesPath === undefined
      ? await getNewDictionaryFile(key, locale, configuration)
      : undefined;
  const directory = join(
    configuration.system.baseDir,
    newDictionariesPath ?? DEFAULT_NEW_DICTIONARIES_PATH
  );
  const filePath =
    rulePath ??
    join(
      directory,
      `${key}${getDeclarationSuffixes(configuration.content?.rules)[0]}.json`
    );

  if (!rulePath) assertPathWithin(filePath, directory);

  return filePath;
};

/**
 * Writes a dictionary to the file that declares it: the only way content is
 * written, whatever its source and format.
 *
 * - A `.content` file receives the dictionary with its metadata.
 * - A message file (JSON, PO) receives its messages only, in its own syntax.
 *
 * @throws When the file is read-only, malformed, or outside of the project.
 */
export const writeContentDeclaration = async (
  dictionary: Dictionary,
  configuration: IntlayerConfig,
  options?: WriteContentDeclarationOptions
): Promise<{ status: DictionaryStatus; path: string }> => {
  // A remote dictionary lives in the CMS only: writing it would create a
  // local declaration the build then merges with the CMS copy
  if (dictionary.location === 'remote') {
    throw new Error(
      `Dictionary "${dictionary.key}" is remote: it cannot be written to a local content file`
    );
  }

  const { baseDir } = configuration.system;
  const { newDictionariesPath, localeList, skipFormat } = options ?? {};

  const unmergedDictionariesRecord =
    options?.unmergedDictionaries ??
    readDictionariesFromDisk<Record<string, Dictionary[]>>(
      configuration.system.unmergedDictionariesDir
    );
  const existingDictionary = unmergedDictionariesRecord[dictionary.key]?.find(
    ({ localId }) => localId === dictionary.localId
  );

  const declaredFilePath =
    existingDictionary?.filePath ?? dictionary.filePath ?? undefined;
  // A dictionary pushed from Windows may carry `\\` separators: on POSIX
  // they would end up in the file name instead of creating directories
  const filePath = declaredFilePath
    ? resolve(baseDir, normalizePath(declaredFilePath))
    : await getNewFilePath(dictionary, configuration, newDictionariesPath);
  const writtenStatus: DictionaryStatus = existingDictionary?.filePath
    ? 'updated'
    : dictionary.filePath
      ? 'created'
      : 'imported';

  const rules = await resolveContentRules(configuration);

  if (getCatalogFile(filePath, rules, configuration)) {
    const isWritten = await writeCatalogDictionary(
      dictionary,
      filePath,
      configuration,
      options ?? {}
    );

    return { status: isWritten ? writtenStatus : 'up-to-date', path: filePath };
  }

  // Up to date, nothing to do
  if (
    existingDictionary?.filePath &&
    isDeepStrictEqual(existingDictionary, dictionary)
  ) {
    return { status: 'up-to-date', path: filePath };
  }

  const match = findRuleForContentFile(filePath, rules, baseDir);

  if (match?.rule.isReadOnly && match.field === 'content') {
    throw new Error(
      `${match.relativePath} is read-only (\`readOnly\` of ${match.rule.label}): set a \`fill\` to write the translations elsewhere.`
    );
  }

  await writeFileWithDirectories(
    filePath,
    await formatContentDeclaration(dictionary, { configuration, localeList }),
    configuration,
    skipFormat
  );

  return { status: writtenStatus, path: filePath };
};

const writeFileWithDirectories = async (
  absoluteFilePath: string,
  dictionary: Dictionary,
  configuration: IntlayerConfig,
  skipFormat = false
): Promise<void> => {
  // Extract the directory from the file path
  const dir = dirname(absoluteFilePath);

  // Create the directory recursively
  await mkdir(dir, { recursive: true });

  const extension = extname(absoluteFilePath);

  if (extension === '.md' || extension === '.mdx') {
    await writeMarkdownFile(absoluteFilePath, dictionary, configuration);
    return;
  }

  if (extension === '.yaml' || extension === '.yml') {
    await writeYamlFile(absoluteFilePath, dictionary, configuration);
    return;
  }

  // Handle JSON, JSONC, and JSON5 via the AST transformer
  if (['.json', '.jsonc', '.json5'].includes(extension)) {
    let fileContent = '{}';

    if (existsSync(absoluteFilePath)) {
      try {
        fileContent = await readFile(absoluteFilePath, 'utf-8');
      } catch {
        // ignore read errors, start with empty object
      }
    }

    const isNewFile = !existsSync(absoluteFilePath);

    // Keep the existing end-of-file newline (new files get one): a build that
    // skips the formatter must not rewrite every declaration over it.
    const shouldEndWithNewline = isNewFile || fileContent.endsWith('\n');
    const rawTransformedContent = transformJSONFile(fileContent, dictionary);
    const transformedContent =
      shouldEndWithNewline && !rawTransformedContent.endsWith('\n')
        ? `${rawTransformedContent}\n`
        : rawTransformedContent;

    // Unchanged declaration: leave the file (and its mtime) untouched
    if (!isNewFile && transformedContent === fileContent) return;

    // We use standard writeFile because transformedContent is already a string
    const tempDir = configuration.system?.tempDir;
    if (tempDir) {
      await mkdir(tempDir, { recursive: true });
    }

    const tempFileName = `${basename(absoluteFilePath)}.${Date.now()}-${Math.random().toString(36).slice(2)}.tmp`;
    const tempPath = tempDir
      ? join(tempDir, tempFileName)
      : `${absoluteFilePath}.${tempFileName}`;
    try {
      await writeFile(tempPath, transformedContent, 'utf-8');
      await rename(tempPath, absoluteFilePath);
    } catch (error) {
      try {
        await rm(tempPath, { force: true });
      } catch {
        // Ignore
      }
      throw error;
    }

    if (!skipFormat) runFormatCommand(absoluteFilePath, configuration);

    return;
  }

  const knownJsExtensions = new Set([
    '.ts',
    '.tsx',
    '.js',
    '.jsx',
    '.mjs',
    '.cjs',
  ]);

  if (!knownJsExtensions.has(extension)) {
    throw new Error(
      `${absoluteFilePath} cannot be written: no content rule describes it.`
    );
  }

  await writeJSFile(absoluteFilePath, dictionary, configuration, skipFormat);

  // remove the cache as content has changed
  // Will force a new preparation of the intlayer on next build
  try {
    const sentinelPath = join(
      configuration.system.cacheDir,
      'intlayer-prepared.lock'
    );
    await rm(sentinelPath, { recursive: true });
  } catch {}
};
