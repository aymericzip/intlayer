import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { normalizePath } from '@intlayer/config/utils';
import { insertContentInDictionary } from '@intlayer/core/plugins';
import {
  buildDictionary,
  ensureIntlayerBundle,
  formatDictionary,
  formatDictionaryOutput,
  formatLocalDictionaries,
  loadContentDeclaration,
  writeContentDeclaration,
} from '@intlayer/engine/build';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, DictionaryKey } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import { resolveContentFilePaths } from './utils/extractDictionaryInfo';
import {
  getReadFieldsByDictionary,
  type ReadFields,
} from './utils/getReadFields';
import { getComponentFilePath } from './utils/resolveDictionaryKey';

const hasInsertionVars = (str: string): boolean => /\{\{[^}]+\}\}/.test(str);

const getInsertionFields = (template: string): string[] => {
  const fields = new Set<string>();
  const regex = /\{\{([^}]+)\}\}/g;
  for (
    let match = regex.exec(template);
    match !== null;
    match = regex.exec(template)
  ) {
    const field = match[1]?.trim();
    if (field) fields.add(field);
  }
  return [...fields];
};

/**
 * Translation node structure used in dictionaries
 */
type TranslationNode = {
  nodeType: 'translation';
  translation: Record<string, string>;
};

/**
 * Dictionary content structure - map of keys to translation nodes
 */
type DictionaryContentMap = Record<string, TranslationNode>;

/** The fields of `content` named in `fieldNames`, in their original order. */
const pickFields = <Content extends Record<string, unknown>>(
  content: Content,
  fieldNames: ReadonlySet<string>
): Content =>
  Object.fromEntries(
    Object.entries(content).filter(([fieldName]) => fieldNames.has(fieldName))
  ) as Content;

/** Component files whose dictionary reads the Babel parser can trace. */
const TRACEABLE_EXTENSIONS = new Set([
  '.tsx',
  '.jsx',
  '.ts',
  '.js',
  '.cjs',
  '.mjs',
]);

/**
 * Fields of `dictionaryKey` the component still reads through its hook
 * (`content.title`): the extractor only lists the strings left hardcoded, so
 * pruning must spare them. Empty when the component cannot be analyzed.
 */
const getComponentReadFields = async (
  filePath: string,
  dictionaryKey: string
): Promise<ReadFields> => {
  if (!TRACEABLE_EXTENSIONS.has(extname(filePath))) return new Set();

  try {
    const fileCode = await readFile(filePath, 'utf-8');

    // A hook call names its key as a literal: without it, nothing to parse
    if (!fileCode.includes(dictionaryKey)) return new Set();

    return (
      getReadFieldsByDictionary(fileCode, filePath).get(dictionaryKey) ??
      new Set()
    );
  } catch {
    return new Set();
  }
};

/**
 * Cached bundle file path to optimize performance
 */
let cachedBundleFilePath: string | undefined;

/**
 * Replaces the insertion nodes of re-extracted keys by the node they wrap
 * (translation node or per-locale string), which `insertContentInDictionary`
 * knows how to update. Without it, the merge overwrites an insertion node
 * with the raw source text and drops its translations. The caller wraps the
 * merged node back when the text still holds `{{variables}}`.
 */
const unwrapExtractedInsertionNodes = (
  existingDictionary: Dictionary | null,
  extractedContent: Record<string, string>
): Dictionary | null => {
  const content = existingDictionary?.content as
    | Record<string, unknown>
    | undefined;

  if (!content || typeof content !== 'object') return existingDictionary;

  let unwrappedContent: Record<string, unknown> | undefined;

  for (const key in extractedContent) {
    const node = content[key] as
      | { nodeType?: string; [NodeTypes.INSERTION]?: unknown }
      | undefined;

    if (node?.nodeType !== NodeTypes.INSERTION) continue;

    unwrappedContent ??= { ...content };
    unwrappedContent[key] = node[NodeTypes.INSERTION];
  }

  return unwrappedContent
    ? ({ ...existingDictionary, content: unwrappedContent } as Dictionary)
    : existingDictionary;
};

/**
 * Merge extracted content with existing dictionary for multilingual format.
 * - Keys in extracted but not in existing: added with default locale only
 * - Keys in both: preserve existing translations, update default locale value
 * - Keys in existing but not in extracted: removed (no longer in source)
 */
export const mergeWithExistingMultilingualDictionary = (
  extractedContent: Record<string, string>,
  existingDictionary: Dictionary | null,
  defaultLocale: string,
  prune = true,
  keptFields: ReadonlySet<string> = new Set()
): DictionaryContentMap => {
  const dictionary: Dictionary =
    unwrapExtractedInsertionNodes(existingDictionary, extractedContent) ??
    ({
      key: '',
      content: {},
      filePath: '',
    } as Dictionary);

  const mergedDictionary = insertContentInDictionary(
    dictionary,
    extractedContent,
    defaultLocale as Locale
  );

  const mergedContent = mergedDictionary.content as DictionaryContentMap;

  // Pruning: remove keys neither extracted nor kept
  const finalContent: DictionaryContentMap = prune
    ? pickFields(mergedContent, keptFields)
    : { ...mergedContent };
  for (const key in extractedContent) {
    const contentNode = mergedContent[key];
    if (contentNode) {
      finalContent[key] = contentNode;
    }
  }

  // Promote any key whose source text contains {{vars}} to an insertion node
  for (const key in extractedContent) {
    const rawValue = extractedContent[key];
    if (typeof rawValue === 'string' && hasInsertionVars(rawValue)) {
      const node = finalContent[key] as any;
      if (node && node.nodeType === NodeTypes.TRANSLATION) {
        (finalContent as any)[key] = {
          nodeType: NodeTypes.INSERTION,
          [NodeTypes.INSERTION]: node,
          fields: getInsertionFields(rawValue),
        };
      }
    }
  }

  return finalContent;
};

/**
 * Merge extracted content with existing dictionary for per-locale format.
 * - Keys in extracted but not in existing: added
 * - Keys in both: update value
 * - Keys in existing but not in extracted: removed (no longer in source)
 */
export const mergeWithExistingPerLocaleDictionary = (
  extractedContent: Record<string, string>,
  existingDictionary: Dictionary | null,
  prune = true,
  keptFields: ReadonlySet<string> = new Set()
): Record<string, string> => {
  const dictionary: Dictionary =
    unwrapExtractedInsertionNodes(existingDictionary, extractedContent) ??
    ({
      key: '',
      content: {},
      filePath: '',
    } as Dictionary);

  const mergedDictionary = insertContentInDictionary(
    dictionary,
    extractedContent
  );

  const mergedContent = mergedDictionary.content as Record<string, string>;

  // Pruning: remove keys neither extracted nor kept
  const finalContent: Record<string, string> = prune
    ? pickFields(mergedContent, keptFields)
    : { ...mergedContent };
  for (const key in extractedContent) {
    const contentStr = mergedContent[key];
    if (contentStr) {
      finalContent[key] = contentStr;
    }
  }

  // Promote any key whose source text contains {{vars}} to an insertion node
  for (const key in extractedContent) {
    const rawValue = extractedContent[key];
    if (typeof rawValue === 'string' && hasInsertionVars(rawValue)) {
      const currentVal = finalContent[key];
      if (typeof currentVal === 'string') {
        (finalContent as any)[key] = {
          nodeType: NodeTypes.INSERTION,
          [NodeTypes.INSERTION]: currentVal,
          fields: getInsertionFields(rawValue),
        };
      }
    }
  }

  return finalContent;
};

/**
 * Loads the content declaration at `absolutePath`, or `null` when there is
 * none or it cannot be loaded.
 */
const loadExistingDeclaration = async (
  absolutePath: string,
  configuration: IntlayerConfig
): Promise<Dictionary | null> => {
  if (!existsSync(absolutePath)) return null;

  cachedBundleFilePath ??= await ensureIntlayerBundle(configuration);

  try {
    const dictionary = await loadContentDeclaration(
      absolutePath,
      configuration,
      cachedBundleFilePath
    );

    return dictionary ?? null;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/** Inputs of {@link moveTranslationsToKey}. */
type MoveTranslationsToKeyParams = {
  dictionaryKey: DictionaryKey;
  filePath: string;
  componentFilePath: string;
  configuration: IntlayerConfig;
  skipFormat: boolean;
  unmergedDictionaries?: Record<string, Dictionary[]>;
};

/**
 * Moves the other locales' per-locale declarations of a component to
 * `dictionaryKey` when they still declare another key, so a key change of the
 * default-locale file does not orphan their translations.
 *
 * @returns The moved declarations, to build with the default-locale one.
 */
const moveTranslationsToKey = async ({
  dictionaryKey,
  filePath,
  componentFilePath,
  configuration,
  skipFormat,
  unmergedDictionaries,
}: MoveTranslationsToKeyParams): Promise<Dictionary[]> => {
  const { locales, defaultLocale } = configuration.internationalization;
  const { baseDir } = configuration.system;

  const movedDictionaries = await Promise.all(
    locales
      .filter((locale) => locale !== defaultLocale)
      .map(async (locale): Promise<Dictionary | undefined> => {
        let localeFilePath: string;

        try {
          ({ absolutePath: localeFilePath } = await resolveContentFilePaths(
            filePath,
            dictionaryKey,
            configuration,
            locale,
            undefined,
            unmergedDictionaries
          ));
        } catch {
          // Output disabled for this locale
          return undefined;
        }

        const localeDictionary = await loadExistingDeclaration(
          localeFilePath,
          configuration
        );

        const isOrphaned =
          localeDictionary !== null &&
          localeDictionary.key !== dictionaryKey &&
          (localeDictionary.componentFilePath ?? componentFilePath) ===
            componentFilePath;

        if (!isOrphaned) return undefined;

        const relativeFilePath = normalizePath(
          relative(baseDir, localeFilePath)
        );
        const [movedDictionary] = formatLocalDictionaries(
          { [relativeFilePath]: { ...localeDictionary, key: dictionaryKey } },
          configuration
        );

        if (!movedDictionary) return undefined;

        // Read as the file holds it: converted before it is built
        const builtDictionary = formatDictionary(movedDictionary);

        // `localId` and `filePath` are not persisted, `location` would be
        await writeContentDeclaration(
          {
            ...localeDictionary,
            key: dictionaryKey,
            localId: movedDictionary.localId,
            filePath: relativeFilePath,
          },
          configuration,
          {
            newDictionariesPath: relative(baseDir, dirname(localeFilePath)),
            localeList: [locale],
            skipFormat,
            unmergedDictionaries,
          }
        );

        return builtDictionary;
      })
  );

  return movedDictionaries.filter(
    (dictionary): dictionary is Dictionary => dictionary !== undefined
  );
};

/** Options of {@link writeExtractedContent}. */
export type WriteExtractedContentOptions = {
  /**
   * Drop the existing fields that are neither in `extractedContent` nor read
   * by the component through its hook (full-file extraction). Off for a
   * partial extraction, which only adds.
   */
  prune?: boolean;
  /** Skip the project formatter after writing the declaration. */
  skipFormat?: boolean;
  /**
   * Already loaded unmerged dictionaries. Without it, every call reads all
   * the dictionaries from disk, which turns bulk extraction quadratic.
   */
  unmergedDictionaries?: Record<string, Dictionary[]>;
};

/** Result of {@link writeExtractedContent}. */
export type WriteExtractedContentResult = {
  /** Absolute path of the content declaration. */
  absolutePath: string;
  /**
   * Dictionary to pass to `buildDictionary`, or `null` when the declaration
   * on disk already holds this content and its build output exists.
   */
  dictionaryToBuild: Dictionary | null;
  /**
   * Other locales' declarations moved to `dictionaryKey` along with it, to
   * build in the same call.
   */
  movedDictionaries: Dictionary[];
};

/**
 * Whether the declaration on disk already matches the merge result and its
 * built dictionary exists, so neither a write nor a build is needed.
 */
const isDeclarationUpToDate = (
  existingDictionary: Dictionary | null,
  mergedDictionary: Dictionary,
  configuration: IntlayerConfig
): boolean => {
  if (!existingDictionary) return false;

  const isSameDeclaration =
    existingDictionary.key === mergedDictionary.key &&
    existingDictionary.locale === mergedDictionary.locale &&
    existingDictionary.componentFilePath ===
      mergedDictionary.componentFilePath &&
    isDeepStrictEqual(existingDictionary.content, mergedDictionary.content);

  if (!isSameDeclaration) return false;

  return existsSync(
    join(configuration.system.dictionariesDir, `${mergedDictionary.key}.json`)
  );
};

/**
 * A file written with `compiler.noMetadata` holds the content alone: wraps it
 * back into a dictionary, so its fields are not mistaken for dictionary ones.
 */
const withoutMetadataWrapper = (
  declaration: Dictionary | null,
  dictionaryKey: DictionaryKey,
  configuration: IntlayerConfig
): Dictionary | null =>
  declaration && configuration.compiler?.noMetadata
    ? ({ key: dictionaryKey, content: declaration } as Dictionary)
    : declaration;

/**
 * Message format of a per-locale declaration: its own `format`, else the
 * project's `dictionary.format`. `undefined` for the intlayer format.
 */
const getMessageFormat = (
  existingDictionary: Dictionary | null,
  configuration: IntlayerConfig
): Dictionary['format'] | undefined => {
  const format = existingDictionary?.format ?? configuration.dictionary?.format;

  return format && format !== 'intlayer' ? format : undefined;
};

/**
 * Merges extracted content into its content declaration and writes it, without
 * building. Callers build the returned dictionary themselves, which lets a
 * bundler plugin build many dictionaries in one `buildDictionary` call.
 */
export const writeExtractedContent = async (
  extractedContent: Record<string, string>,
  dictionaryKey: DictionaryKey,
  filePath: string,
  configuration: IntlayerConfig,
  options: WriteExtractedContentOptions = {}
): Promise<WriteExtractedContentResult> => {
  const { prune = true, skipFormat = false, unmergedDictionaries } = options;

  const { absolutePath, isPerLocale } = await resolveContentFilePaths(
    filePath,
    dictionaryKey,
    configuration,
    undefined,
    undefined,
    unmergedDictionaries
  );

  const { defaultLocale } = configuration.internationalization;
  const { baseDir } = configuration.system;

  const outputDir = dirname(absolutePath);

  const existingDictionary = withoutMetadataWrapper(
    await loadExistingDeclaration(absolutePath, configuration),
    dictionaryKey,
    configuration
  );

  // Fields the component still reads through its hook survive the prune
  const readFields = prune
    ? await getComponentReadFields(filePath, dictionaryKey)
    : new Set<string>();
  const isPruned = prune && readFields !== 'all';
  const keptFields = readFields === 'all' ? new Set<string>() : readFields;

  const relativeContentFilePath = normalizePath(
    relative(baseDir, absolutePath)
  );
  // Record the owning component once the compiler maintains the file
  const ownership =
    prune || existingDictionary?.componentFilePath
      ? { componentFilePath: getComponentFilePath(filePath, configuration) }
      : {};

  /**
   * Message format the per-locale file is written in (`i18next`, `icu`…),
   * `undefined` for the intlayer one. Translation nodes of multilingual files
   * have no plain-string form.
   */
  const messageFormat = isPerLocale
    ? getMessageFormat(existingDictionary, configuration)
    : undefined;

  let mergedDictionary: Dictionary;
  /** What is written: `mergedDictionary` in the message format. */
  let writtenDictionary: Dictionary | undefined;

  if (isPerLocale) {
    const mergedContent = mergeWithExistingPerLocaleDictionary(
      extractedContent,
      // Merged in the intlayer form, whatever the file holds
      existingDictionary && messageFormat
        ? formatDictionary({ ...existingDictionary, format: messageFormat })
        : existingDictionary,
      isPruned,
      keptFields
    );

    mergedDictionary = {
      ...existingDictionary,
      key: dictionaryKey,
      content: mergedContent,
      locale: defaultLocale,
      filePath: relativeContentFilePath,
      ...ownership,
      format: 'intlayer',
    };

    if (messageFormat) {
      writtenDictionary = formatDictionaryOutput(
        mergedDictionary,
        messageFormat
      ) as Dictionary;
    }
  } else {
    const mergedContent = mergeWithExistingMultilingualDictionary(
      extractedContent,
      existingDictionary,
      defaultLocale,
      isPruned,
      keptFields
    );

    mergedDictionary = {
      ...existingDictionary,
      key: dictionaryKey,
      content: mergedContent,
      filePath: relativeContentFilePath,
      ...ownership,
    };
  }

  if (
    isDeclarationUpToDate(
      existingDictionary,
      writtenDictionary ?? mergedDictionary,
      configuration
    )
  ) {
    return { absolutePath, dictionaryToBuild: null, movedDictionaries: [] };
  }

  await mkdir(outputDir, { recursive: true });

  const relativeDir = relative(baseDir, outputDir);

  const writeResult = await writeContentDeclaration(
    writtenDictionary ?? mergedDictionary,
    configuration,
    {
      newDictionariesPath: relativeDir,
      localeList: [defaultLocale],
      skipFormat,
      unmergedDictionaries,
    }
  );

  const writtenFilePath = normalizePath(
    relative(baseDir, writeResult?.path ?? absolutePath)
  );

  // Same `localId` as the loader gives this file, so the build replaces its
  // stored entry instead of appending a duplicate next to it
  const [dictionaryToBuild] = formatLocalDictionaries(
    { [writtenFilePath]: mergedDictionary },
    configuration
  );

  const movedDictionaries = isPerLocale
    ? await moveTranslationsToKey({
        dictionaryKey,
        filePath,
        componentFilePath: getComponentFilePath(filePath, configuration),
        configuration,
        skipFormat,
        unmergedDictionaries,
      })
    : [];

  return {
    absolutePath,
    dictionaryToBuild: dictionaryToBuild ?? null,
    movedDictionaries,
  };
};

/**
 * Helper to write extracted content to dictionary file(s), then build it.
 * Skips both when the declaration is already up to date.
 *
 * @param prune - Drop the existing fields that are neither in
 * `extractedContent` nor read by the component through its hook (full-file
 * extraction). Off for a partial extraction, which only adds.
 */
export const writeContentHelper = async (
  extractedContent: Record<string, string>,
  dictionaryKey: DictionaryKey,
  filePath: string,
  configuration: IntlayerConfig,
  prune = true
): Promise<string> => {
  const { absolutePath, dictionaryToBuild, movedDictionaries } =
    await writeExtractedContent(
      extractedContent,
      dictionaryKey,
      filePath,
      configuration,
      { prune }
    );

  if (dictionaryToBuild) {
    await buildDictionary(
      [dictionaryToBuild, ...movedDictionaries],
      configuration
    );
  }

  return absolutePath;
};
