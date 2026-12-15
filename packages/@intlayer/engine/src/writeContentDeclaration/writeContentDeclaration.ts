import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { COMPILER_NO_METADATA } from '@intlayer/config/defaultValues';
import { normalizePath } from '@intlayer/config/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { runFormatCommand } from '../detectFormatCommand';
import { readDictionariesFromDisk } from '../utils/readDictionariesFromDisk';
import type { DictionaryStatus } from './dictionaryStatus';
import { formatContentDeclaration } from './renderContentDeclaration';
import { transformJSONFile } from './transformJSONFile';
import { writeJSFile } from './writeJSFile';
import { writeMarkdownFile } from './writeMarkdownFile';
import { writeYamlFile } from './writeYamlFile';

type WriteContentDeclarationOptions = {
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

const defaultOptions = {
  newDictionariesPath: 'intlayer-dictionaries',
} satisfies WriteContentDeclarationOptions;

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

  const { system, compiler } = configuration;
  const { baseDir } = system;

  const noMetadata = compiler?.noMetadata ?? COMPILER_NO_METADATA;
  const { newDictionariesPath, localeList, skipFormat } = {
    ...defaultOptions,
    ...options,
  };

  const newDictionaryLocationPath = join(baseDir, newDictionariesPath);

  const unmergedDictionariesRecord =
    options?.unmergedDictionaries ??
    readDictionariesFromDisk<Record<string, Dictionary[]>>(
      configuration.system.unmergedDictionariesDir
    );
  const unmergedDictionaries = unmergedDictionariesRecord[
    dictionary.key
  ] as Dictionary[];

  const existingDictionary = unmergedDictionaries?.find(
    (el) => el.localId === dictionary.localId
  );

  const formattedContentDeclaration = await formatContentDeclaration(
    dictionary,
    { configuration, localeList }
  );

  if (existingDictionary?.filePath) {
    // Compare existing dictionary content with new dictionary content
    const isSameContent = isDeepStrictEqual(existingDictionary, dictionary);

    const filePath = resolve(
      configuration.system.baseDir,
      normalizePath(existingDictionary.filePath)
    );

    // Up to date, nothing to do
    if (isSameContent) {
      return {
        status: 'up-to-date',
        path: filePath,
      };
    }

    await writeFileWithDirectories(
      filePath,
      formattedContentDeclaration,
      configuration,
      noMetadata,
      skipFormat
    );

    return { status: 'updated', path: filePath };
  }

  if (dictionary.filePath) {
    // A dictionary pushed from Windows may carry `\` separators: on POSIX
    // they would end up in the file name instead of creating directories
    const filePath = resolve(
      configuration.system.baseDir,
      normalizePath(dictionary.filePath)
    );

    await writeFileWithDirectories(
      filePath,
      formattedContentDeclaration,
      configuration,
      noMetadata,
      skipFormat
    );

    return { status: 'created', path: filePath };
  }

  // No existing dictionary, write to new location
  const contentDeclarationPath = join(
    newDictionaryLocationPath,
    `${dictionary.key}.content.json`
  );

  await writeFileWithDirectories(
    contentDeclarationPath,
    formattedContentDeclaration,
    configuration,
    noMetadata,
    skipFormat
  );

  return {
    status: 'imported',
    path: contentDeclarationPath,
  };
};

const writeFileWithDirectories = async (
  absoluteFilePath: string,
  dictionary: Dictionary,
  configuration: IntlayerConfig,
  noMetadata?: boolean,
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
    const rawTransformedContent = transformJSONFile(
      fileContent,
      dictionary,
      noMetadata
    );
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
    // Unknown extension (e.g. .po managed by a plugin) — skip; the plugin
    // owns this file format and writeJSFile / prettier would corrupt it.
    return;
  }

  await writeJSFile(
    absoluteFilePath,
    dictionary,
    configuration,
    noMetadata,
    skipFormat
  );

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
