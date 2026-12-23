import { dirname } from 'node:path';
import {
  configurationFilesCandidates,
  getConfiguration,
  searchConfigurationFile,
} from '@intlayer/config/node';
import { clearAllCache, normalizePath } from '@intlayer/config/utils';
import { buildComponentFilesList } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { type FileEvent, FileChangeType } from 'vscode-languageserver/node';
import { createDictionaryReader } from './dictionaryFiles';
import type { FileFieldUsage } from './fieldUsage';

/**
 * Files whose changes invalidate the caches: content declarations,
 * configuration, env and package.json files, and built dictionaries.
 */
export const INVALIDATING_FILE_GLOBS: string[] = [
  '**/*.content.*',
  `**/{${[
    ...configurationFilesCandidates,
    '.env',
    '.env.*',
    'package.json',
  ].join(',')}}`,
  '**/.intlayer/unmerged_dictionary/*.json',
];

const DICTIONARY_CACHE_TTL_MS = 5_000;
const SOURCE_FILES_CACHE_TTL_MS = 30_000;
const DICTIONARY_USAGES_CACHE_TTL_MS = 5_000;

/** Folders of built output, on top of the project's own exclusions. */
const BUILD_OUTPUT_GLOBS = [
  '**/.output/**',
  '**/.svelte-kit/**',
  '**/src-tauri/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/.expo/**',
  '**/.vercel/**',
  '**/.turbo/**',
  '**/.tanstack/**',
  '**/dist/**',
  '**/build/**',
  '**/node_modules/**',
];

/** Values kept for a limited time, by key. */
type TimedCache<TValue> = {
  /** The value under `key`, computed again once older than the TTL. */
  get: (key: string, compute: () => TValue) => TValue;
  clear: () => void;
};

const createTimedCache = <TValue>(timeToLiveMs: number): TimedCache<TValue> => {
  const entries = new Map<string, { value: TValue; cachedAt: number }>();

  return {
    get: (key, compute) => {
      const cached = entries.get(key);

      if (cached && Date.now() - cached.cachedAt < timeToLiveMs) {
        return cached.value;
      }

      const value = compute();
      entries.set(key, { value, cachedAt: Date.now() });

      return value;
    },
    clear: () => entries.clear(),
  };
};

/** The deepest of `folders` holding `directory`. */
export const findEnclosingFolder = (
  folders: string[],
  directory: string
): string | undefined =>
  folders
    .filter((folder) => `${directory}/`.startsWith(`${folder}/`))
    .sort((first, second) => second.length - first.length)[0];

type ProjectStateOptions = {
  log: (message: string) => void;
  /** Workspace folder holding a file outside of any configured project. */
  getWorkspaceRoot: (fileDirectory: string) => string | null | undefined;
};

/** Everything the server knows about the projects of the workspace. */
export type ProjectState = {
  /**
   * Configuration of the project owning a file, resolved from the file: the
   * server's working directory is not the project root.
   */
  getConfig: (absolutePath: string) => IntlayerConfig | null;
  /** Built dictionaries of the project, by key. */
  getDictionaries: (config: IntlayerConfig) => Record<string, Dictionary[]>;
  /** Built dictionaries registered under `dictionaryKey`. */
  getDictionariesForKey: (
    config: IntlayerConfig,
    dictionaryKey: string
  ) => Dictionary[];
  /** Source files that may read dictionaries. */
  getSourceFiles: (config: IntlayerConfig) => string[];
  /** Usages of a dictionary; concurrent requests share one scan. */
  getDictionaryUsages: (
    config: IntlayerConfig,
    dictionaryKey: string,
    scan: () => Promise<FileFieldUsage[]>
  ) => Promise<FileFieldUsage[]>;
  /** Forget the scanned usages, e.g. once a source file is saved. */
  clearDictionaryUsages: () => void;
  /** Forget everything. */
  invalidate: () => void;
  /** Forget only what the changed files may affect. */
  invalidateChangedFiles: (changes: FileEvent[]) => void;
};

const isBuiltDictionaryUri = (uri: string): boolean =>
  uri.includes('/.intlayer/unmerged_dictionary/');

const isContentUri = (uri: string): boolean => /\.content\.[^/]*$/.test(uri);

/** Create the caches over the projects of the workspace. */
export const createProjectState = ({
  log,
  getWorkspaceRoot,
}: ProjectStateOptions): ProjectState => {
  /** Directory of a file → directory of the closest intlayer config. */
  const projectRoots = new Map<string, string>();
  const configs = new Map<string, IntlayerConfig>();
  const readDictionaries = createDictionaryReader();
  const dictionaries = createTimedCache<Record<string, Dictionary[]>>(
    DICTIONARY_CACHE_TTL_MS
  );
  const sourceFiles = createTimedCache<string[]>(SOURCE_FILES_CACHE_TTL_MS);
  const dictionaryUsages = createTimedCache<Promise<FileFieldUsage[]>>(
    DICTIONARY_USAGES_CACHE_TTL_MS
  );

  /**
   * `getConfiguration({ baseDir })` treats `baseDir` as the project root and
   * derives every `system.*` path from it, so passing the file's own directory
   * would resolve `.intlayer/` next to the file (e.g. `src/.intlayer/…`)
   * instead of at the project root — leaving every dictionary lookup empty.
   */
  const getProjectRoot = (fileDirectory: string): string => {
    const cached = projectRoots.get(fileDirectory);

    if (cached !== undefined) return cached;

    const { configurationFilePath } = searchConfigurationFile(fileDirectory);
    const projectRoot = configurationFilePath
      ? dirname(configurationFilePath)
      : (getWorkspaceRoot(fileDirectory) ?? fileDirectory);

    projectRoots.set(fileDirectory, projectRoot);

    return projectRoot;
  };

  const getDictionaries: ProjectState['getDictionaries'] = (config) =>
    dictionaries.get(config.system.baseDir, () =>
      readDictionaries(config.system.unmergedDictionariesDir)
    );

  const invalidateDictionaries = (): void => {
    dictionaries.clear();
    dictionaryUsages.clear();
  };

  const invalidate = (): void => {
    // `getConfiguration` memoizes by options: without this a changed
    // configuration file would keep resolving to its previous evaluation.
    clearAllCache();
    configs.clear();
    projectRoots.clear();
    sourceFiles.clear();
    invalidateDictionaries();
  };

  return {
    getConfig: (absolutePath) => {
      try {
        const baseDir = getProjectRoot(dirname(absolutePath));
        const cached = configs.get(baseDir);

        if (cached) return cached;

        const config = getConfiguration({ baseDir });

        configs.set(baseDir, config);
        log(
          `project configuration loaded — baseDir=${config.system.baseDir} unmergedDictionariesDir=${config.system.unmergedDictionariesDir}`
        );

        return config;
      } catch (error) {
        log(`project configuration failed: ${error}`);

        return null;
      }
    },
    getDictionaries,
    getDictionariesForKey: (config, dictionaryKey) => {
      const projectDictionaries = getDictionaries(config);

      return Object.hasOwn(projectDictionaries, dictionaryKey)
        ? (projectDictionaries[dictionaryKey] ?? [])
        : [];
    },
    getSourceFiles: (config) =>
      sourceFiles.get(config.system.baseDir, () => {
        const startTime = Date.now();
        const files = buildComponentFilesList(config, BUILD_OUTPUT_GLOBS);

        log(
          `source files scanned: ${files.length} file(s) in ${Date.now() - startTime}ms`
        );

        return files;
      }),
    getDictionaryUsages: (config, dictionaryKey, scan) =>
      dictionaryUsages.get(`${config.system.baseDir}:${dictionaryKey}`, scan),
    clearDictionaryUsages: dictionaryUsages.clear,
    invalidate,
    invalidateChangedFiles: (changes) => {
      const uris = changes.map(({ uri }) => normalizePath(uri));

      // A rebuild rewrites many dictionaries: keep the configuration, which is
      // far slower to evaluate than they are to read
      if (uris.every((uri) => isBuiltDictionaryUri(uri) || isContentUri(uri))) {
        invalidateDictionaries();

        // A component is often created or removed along with its content
        if (changes.some(({ type }) => type !== FileChangeType.Changed)) {
          sourceFiles.clear();
        }

        return;
      }

      invalidate();
    },
  };
};
