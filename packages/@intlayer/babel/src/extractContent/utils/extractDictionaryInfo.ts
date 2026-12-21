import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, relative, resolve } from 'node:path';
import { assertPathInProject, normalizePath } from '@intlayer/config/utils';
import { getCatalogFile } from '@intlayer/engine/catalog';
import {
  findRuleForContentFile,
  getComponentContentLocation,
  resolveContentRules,
} from '@intlayer/engine/contentRules';
import { type Format, getFormatFromExtension } from '@intlayer/engine/utils';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, DictionaryFormat } from '@intlayer/types/dictionary';
import {
  extractComponentName,
  extractDictionaryKey,
} from './extractDictionaryKey';

export type ResolveContentFilePaths = {
  absolutePath: string;
  relativePath: string;
  /** Whether the file holds a single locale. */
  isPerLocale: boolean;
  /** Whether the file holds messages only, without metadata. */
  isCatalog: boolean;
  /** Syntax of the messages, as the content rule of the file sets it. */
  syntax: DictionaryFormat;
};

/**
 * Resolves the paths for the content files associated with a component: the
 * file that already declares the dictionary, else the one its content rule
 * gives.
 *
 * @throws When the rule cannot receive the dictionary, with the way to fix it.
 */
export const resolveContentFilePaths = async (
  filePath: string,
  componentKey: string,
  configuration: IntlayerConfig,
  locale?: Locale,
  format?: Format,
  /** Already loaded unmerged dictionaries, read from disk when omitted. */
  loadedUnmergedDictionaries?: Record<string, Dictionary[]>,
  /** Source of the component, read from disk when omitted. */
  fileText?: string
): Promise<ResolveContentFilePaths> => {
  const { baseDir } = configuration.system;
  const targetLocale =
    locale ?? configuration.internationalization.defaultLocale;

  const unmergedDictionaries: Record<string, Dictionary[] | undefined> =
    loadedUnmergedDictionaries ?? getUnmergedDictionaries(configuration) ?? {};
  const rules = await resolveContentRules(configuration);

  for (const dictionary of unmergedDictionaries[componentKey] ?? []) {
    const isCandidate =
      dictionary.filePath &&
      dictionary.location !== 'remote' &&
      // First locale dictionary sorted by priority that include the locale
      (dictionary.locale === undefined || dictionary.locale === targetLocale) &&
      (!format ||
        getFormatFromExtension(extname(dictionary.filePath)) === format);

    if (!isCandidate) continue;

    const absolutePath = resolve(baseDir, dictionary.filePath!);

    // Deleted since the last build: the content rule decides again
    if (!existsSync(absolutePath)) continue;

    const match = findRuleForContentFile(absolutePath, rules, baseDir);

    // Nothing can be added to a read-only source
    if (match?.rule.isReadOnly) continue;

    assertPathInProject(absolutePath, configuration);

    return {
      absolutePath,
      relativePath: relative(baseDir, absolutePath),
      // An existing per-locale file must keep merging as per-locale
      isPerLocale: typeof dictionary.locale === 'string',
      isCatalog:
        getCatalogFile(absolutePath, rules, configuration) !== undefined,
      syntax: match?.contentPath.syntax ?? 'intlayer',
    };
  }

  const source =
    fileText ?? (await readFile(filePath, 'utf-8').catch(() => ''));
  const { filePath: absolutePath, ...location } =
    await getComponentContentLocation(
      {
        componentPath: filePath,
        componentName: extractComponentName(filePath, source),
        key: componentKey,
        locale: targetLocale,
        format,
      },
      configuration
    );

  return {
    absolutePath,
    relativePath: normalizePath(relative(baseDir, absolutePath)),
    ...location,
  };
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
  const dictionaryKey = extractDictionaryKey(filePath, fileText, configuration);

  const resolvedPaths = await resolveContentFilePaths(
    filePath,
    dictionaryKey,
    configuration,
    undefined,
    format,
    undefined,
    fileText
  );

  return {
    dictionaryKey,
    ...resolvedPaths,
  };
};
