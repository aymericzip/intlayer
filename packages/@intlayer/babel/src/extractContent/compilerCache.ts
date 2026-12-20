import {
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { COMPILER_CACHE_DIR } from '@intlayer/config/defaultValues';
import {
  assertPathWithin,
  computeKeyId,
  normalizePath,
} from '@intlayer/config/utils';
import {
  getComponentRule,
  getComponentRuleFingerprint,
} from '@intlayer/engine/contentRules';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import typesPackageJson from '@intlayer/types/package.json' with { type: 'json' };
import { SourceMap } from 'magic-string';
import type { PackageName } from './utils/constants';

/**
 * Extractions kept per source file. A file can be compiled under several
 * sources (TanStack Router `?tsr-split=` modules), each one its own entry.
 */
const MAX_ENTRIES_PER_FILE = 8;

/** JSON form of a magic-string source map. */
type SerializedSourceMap = Omit<SourceMap, 'toString' | 'toUrl'>;

/** Result of one extraction, as stored on disk. */
export type CompilerCacheEntry = {
  transformedCode: string | null;
  /** Empty when the file holds no extractable content. */
  extractedContentMap: Record<string, Record<string, string>>;
  sourceMap: SerializedSourceMap | null;
  /**
   * Fingerprint of the stored declarations of each extracted dictionary, so
   * an edited, moved or deleted content file invalidates the entry.
   */
  dictionaryFingerprints: Record<string, string>;
};

/** One cache file, holding the extractions of one source file. */
type CompilerCacheFile = {
  version: string;
  /** Entries by input id, least recently written first. */
  entries: Record<string, CompilerCacheEntry>;
};

/** What identifies one extraction of a source file. */
export type CompilerCacheInput = {
  filePath: string;
  code: string;
  packageName: PackageName;
  configuration: IntlayerConfig;
};

/** Cached extraction, shaped like the result of `extractContent`. */
export type CompilerCacheHit = {
  transformedCode: string | null;
  extractedContentMap: Record<string, Record<string, string>>;
  createSourceMap: () => SourceMap | null;
};

/** Whether `compiler.cache` allows reusing extractions (on by default). */
export const isCompilerCacheEnabled = (
  configuration: IntlayerConfig
): boolean => configuration.compiler?.cache !== false;

const configurationFingerprints = new WeakMap<IntlayerConfig, string>();

/** Hash of the configuration fields every extraction depends on. */
const getConfigurationFingerprint = (configuration: IntlayerConfig): string => {
  const cachedFingerprint = configurationFingerprints.get(configuration);

  if (cachedFingerprint) return cachedFingerprint;

  const fingerprint = computeKeyId([
    configuration.compiler,
    configuration.dictionary?.format,
    configuration.internationalization?.locales,
    configuration.internationalization?.defaultLocale,
    configuration.system.baseDir,
  ]);

  configurationFingerprints.set(configuration, fingerprint);

  return fingerprint;
};

/** Cache file of a source file, named after its path from `baseDir`. */
export const getCompilerCacheFilePath = (
  filePath: string,
  configuration: IntlayerConfig
): string => {
  const { baseDir, cacheDir } = configuration.system;
  const relativeFilePath = normalizePath(relative(baseDir, filePath));

  return join(
    cacheDir,
    COMPILER_CACHE_DIR,
    `${computeKeyId([relativeFilePath])}.json`
  );
};

const getInputId = ({
  filePath,
  code,
  packageName,
  configuration,
}: CompilerCacheInput): string =>
  computeKeyId([
    code,
    packageName,
    getConfigurationFingerprint(configuration),
    // Decides the key, the file and the format of the dictionary
    getComponentRuleFingerprint(getComponentRule(filePath, configuration)),
  ]);

const getTopLevelFieldNames = (content: unknown): string[] =>
  typeof content === 'object' && content !== null
    ? Object.keys(content).sort()
    : [];

/**
 * Fingerprint of the declarations stored under `dictionaryKey`, or
 * `undefined` when the key is not stored or one of its local content files
 * is gone.
 */
const getDictionaryFingerprint = (
  dictionaryKey: string,
  configuration: IntlayerConfig
): string | undefined => {
  const { unmergedDictionariesDir, baseDir } = configuration.system;

  try {
    const unmergedFilePath = resolve(
      unmergedDictionariesDir,
      `${dictionaryKey}.json`
    );
    assertPathWithin(unmergedFilePath, unmergedDictionariesDir);

    const dictionaries = JSON.parse(
      readFileSync(unmergedFilePath, 'utf-8')
    ) as Dictionary[];

    if (!Array.isArray(dictionaries) || dictionaries.length === 0) {
      return undefined;
    }

    // The stored content is not hashed: a compiler write stores the extracted
    // fields only, a full rebuild every field, and nested nodes serialize
    // apart. The content file is the source of both, so its text is hashed;
    // a remote dictionary has no file, so its field names stand in.
    // Sorted: both writers order the declarations apart.
    return computeKeyId(
      dictionaries
        .map((dictionary) =>
          computeKeyId([
            dictionary.filePath,
            dictionary.componentFilePath,
            dictionary.location,
            dictionary.locale,
            dictionary.location === 'remote' || !dictionary.filePath
              ? getTopLevelFieldNames(dictionary.content)
              : readFileSync(resolve(baseDir, dictionary.filePath), 'utf-8'),
          ])
        )
        .sort()
    );
  } catch {
    return undefined;
  }
};

const readCacheFile = (
  cacheFilePath: string
): CompilerCacheFile | undefined => {
  try {
    const cacheFile = JSON.parse(
      readFileSync(cacheFilePath, 'utf-8')
    ) as CompilerCacheFile;

    if (cacheFile.version !== typesPackageJson.version) return undefined;

    return cacheFile;
  } catch {
    return undefined;
  }
};

/** Writes through a temp file, so a concurrent reader never sees half a file. */
const writeCacheFile = (
  cacheFilePath: string,
  cacheFile: CompilerCacheFile
): void => {
  const temporaryFilePath = `${cacheFilePath}.tmp-${process.pid}-${Math.random().toString(36).slice(2)}`;

  try {
    mkdirSync(dirname(cacheFilePath), { recursive: true });
    writeFileSync(temporaryFilePath, JSON.stringify(cacheFile));
    renameSync(temporaryFilePath, cacheFilePath);
  } catch {
    // A failed cache write only costs a new extraction next time
    rmSync(temporaryFilePath, { force: true });
  }
};

/**
 * Returns the stored extraction of this exact source, when the declarations
 * it produced are still the ones on disk.
 */
export const readCompilerCache = (
  input: CompilerCacheInput
): CompilerCacheHit | undefined => {
  const cacheFile = readCacheFile(
    getCompilerCacheFilePath(input.filePath, input.configuration)
  );
  const entry = cacheFile?.entries[getInputId(input)];

  if (!entry) return undefined;

  const isEveryDictionaryUnchanged = Object.entries(
    entry.dictionaryFingerprints
  ).every(
    ([dictionaryKey, fingerprint]) =>
      getDictionaryFingerprint(dictionaryKey, input.configuration) ===
      fingerprint
  );

  if (!isEveryDictionaryUnchanged) return undefined;

  const { sourceMap } = entry;

  return {
    transformedCode: entry.transformedCode,
    extractedContentMap: entry.extractedContentMap,
    // Restores the methods without the constructor, which would re-encode
    // the already encoded `rangeMappings`
    createSourceMap: () =>
      sourceMap
        ? (Object.assign(
            Object.create(SourceMap.prototype),
            sourceMap
          ) as SourceMap)
        : null,
  };
};

/**
 * Stores an extraction once its dictionaries are on disk. Skipped while one
 * of them is not stored yet (its write is still pending), so the entry never
 * vouches for a declaration that does not exist.
 */
export const writeCompilerCache = (
  input: CompilerCacheInput,
  result: {
    transformedCode: string | null;
    extractedContentMap: Record<string, Record<string, string>>;
    createSourceMap?: () => SourceMap | null;
  }
): void => {
  const dictionaryFingerprints: Record<string, string> = {};

  for (const dictionaryKey of Object.keys(result.extractedContentMap)) {
    const fingerprint = getDictionaryFingerprint(
      dictionaryKey,
      input.configuration
    );

    if (!fingerprint) return;

    dictionaryFingerprints[dictionaryKey] = fingerprint;
  }

  const sourceMap = result.createSourceMap?.() ?? null;
  const cacheFilePath = getCompilerCacheFilePath(
    input.filePath,
    input.configuration
  );
  const inputId = getInputId(input);
  const entries = { ...readCacheFile(cacheFilePath)?.entries };

  // Re-inserted last, so trimming drops the least recently written entries
  Reflect.deleteProperty(entries, inputId);
  entries[inputId] = {
    transformedCode: result.transformedCode,
    extractedContentMap: result.extractedContentMap,
    sourceMap: sourceMap
      ? (JSON.parse(JSON.stringify(sourceMap)) as SerializedSourceMap)
      : null,
    dictionaryFingerprints,
  };

  const keptEntries = Object.entries(entries).slice(-MAX_ENTRIES_PER_FILE);

  writeCacheFile(cacheFilePath, {
    version: typesPackageJson.version,
    entries: Object.fromEntries(keptEntries),
  });
};
