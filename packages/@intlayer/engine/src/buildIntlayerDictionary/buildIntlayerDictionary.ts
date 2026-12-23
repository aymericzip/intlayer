import { IMPORT_MODE, OUTPUT_FORMAT } from '@intlayer/config/defaultValues';
import { colorizeKey, getAppLogger } from '@intlayer/config/logger';
import {
  getNestedDictionaryGraph,
  isQualifiedDictionaryGroup,
} from '@intlayer/core/dictionaryManipulator';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  cancelArtifactsRemoval,
  getKeysPendingRemoval,
} from '../utils/dictionaryArtifacts';
import { readDictionariesFromDisk } from '../utils/readDictionariesFromDisk';
import {
  type LocalizedDictionaryOutput,
  type QualifiedMergedDictionaryOutput,
  writeDynamicDictionary,
  writeDynamicQualifiedDictionaries,
} from './writeDynamicDictionary';
import { writeFetchDictionary } from './writeFetchDictionary';
import {
  type PlainMergedDictionaryOutput,
  writeMergedDictionaries,
} from './writeMergedDictionary';
import { writeNestedDictionaries } from './writeNestedDictionary';
import { writeUnmergedDictionaries } from './writeUnmergedDictionary';

export type BuildDictionariesOptions = Partial<{
  formats: typeof OUTPUT_FORMAT;
  importOtherDictionaries: boolean;
  env: 'prod' | 'dev';
  failOnSchemaError?: boolean;
}>;

const defaultOptions = {
  formats: OUTPUT_FORMAT,
  importOtherDictionaries: true,
  env: 'dev',
} as const satisfies BuildDictionariesOptions;

/**
 * Appends the already-built declarations sharing a key with
 * `localDictionaries` (other `localId`), so a partial rebuild does not drop
 * the declarations coming from other content files.
 */
export const addStoredSiblingDictionaries = (
  localDictionaries: Dictionary[],
  configuration: IntlayerConfig
): Dictionary[] => {
  const storedUnmergedDictionaries: Record<string, Dictionary[]> =
    readDictionariesFromDisk(configuration.system.unmergedDictionariesDir);

  const rebuiltIds = new Set(localDictionaries.map(({ localId }) => localId));
  const keysPendingRemoval = new Set(getKeysPendingRemoval(configuration));
  const siblingDictionaries = [
    ...new Set(localDictionaries.map(({ key }) => key)),
  ]
    .filter((key) => !keysPendingRemoval.has(key))
    .flatMap((key) =>
      (storedUnmergedDictionaries[key] ?? []).filter(
        ({ localId }) => !rebuiltIds.has(localId)
      )
    );

  return [...localDictionaries, ...siblingDictionaries];
};

/**
 * This function transpile the bundled code to to make dictionaries as JSON files
 */
export const buildDictionary = async (
  localDictionariesEntries: Dictionary[],
  configuration: IntlayerConfig,
  options?: BuildDictionariesOptions
) => {
  const importMode = configuration?.dictionary?.importMode ?? IMPORT_MODE;

  const { importOtherDictionaries, env, formats } = {
    ...defaultOptions,
    ...options,
  };

  // Reinsert other dictionaries with the same key to avoid merging errors
  const unmergedDictionariesToUpdate: Dictionary[] = importOtherDictionaries
    ? addStoredSiblingDictionaries(localDictionariesEntries, configuration)
    : [...localDictionariesEntries];

  // A key declared again keeps the files a previous removal is about to delete
  cancelArtifactsRemoval(
    unmergedDictionariesToUpdate.map(({ key }) => key),
    configuration
  );

  const unmergedDictionaries = await writeUnmergedDictionaries(
    unmergedDictionariesToUpdate,
    configuration,
    env,
    options?.failOnSchemaError
  );

  const mergedDictionaries = await writeMergedDictionaries(
    unmergedDictionaries,
    configuration
  );

  // `nest()` dependency graph, read back from disk so it stays complete on
  // incremental rebuilds where only a subset of dictionaries was regenerated.
  // Every artifact kind attaches its dependencies, letting `getNesting` resolve
  // them locally instead of through the registry the optimizer strips.
  const nestedDictionaryGraph = getNestedDictionaryGraph(
    Object.values(
      readDictionariesFromDisk<Record<string, Dictionary>>(
        configuration.system.dictionariesDir
      )
    )
  );

  await writeNestedDictionaries(nestedDictionaryGraph, configuration, formats);

  const dictionariesToBuildDynamic: PlainMergedDictionaryOutput = {};
  const qualifiedDictionariesToBuildDynamic: QualifiedMergedDictionaryOutput =
    {};
  const keysToBuildFetch = new Set<string>();

  // Static dictionaries get no per-locale chunks: every read of them —
  // `await getIntlayer` included — goes through the merged JSON.
  for (const [key, mergedResult] of Object.entries(mergedDictionaries)) {
    const dictionary = mergedResult.dictionary;

    if (isQualifiedDictionaryGroup(dictionary)) {
      // Collections / variants resolve their qualifier at
      // runtime from a selector. Static mode keeps every entry in one JSON;
      // dynamic mode splits them into one chunk per (locale, qualifierId).
      const entryMode = dictionary.importMode ?? importMode;

      if (entryMode === 'dynamic') {
        qualifiedDictionariesToBuildDynamic[key] = {
          dictionaryPath: mergedResult.dictionaryPath,
          dictionary,
        };
      } else if (entryMode === 'fetch') {
        const appLogger = getAppLogger(configuration);
        appLogger(
          `Dictionary ${colorizeKey(key)} uses 'fetch' import mode with (${dictionary.qualifierTypes.join(', ')}) entries — fetch mode is not qualifier-aware yet, falling back to static import.`,
          { level: 'warn' }
        );
      }

      continue;
    }

    const mode = dictionary.importMode ?? importMode;

    if (mode === 'dynamic' || mode === 'fetch') {
      dictionariesToBuildDynamic[key] = {
        dictionaryPath: mergedResult.dictionaryPath,
        dictionary,
      };
    }

    if (mode === 'fetch') {
      keysToBuildFetch.add(key);
    }
  }

  // A lazily loaded dictionary resolves its `nest()` references from chunks
  // loaded by the same loader, so its nest targets need dynamic artifacts of
  // their own — whatever import mode they declare for their own call sites.
  for (const consumerKey of Object.keys(dictionariesToBuildDynamic)) {
    for (const nestedKey of nestedDictionaryGraph.get(consumerKey) ?? []) {
      if (dictionariesToBuildDynamic[nestedKey]) continue;

      const nestedResult = mergedDictionaries[nestedKey];
      if (
        !nestedResult ||
        isQualifiedDictionaryGroup(nestedResult.dictionary)
      ) {
        continue;
      }

      dictionariesToBuildDynamic[nestedKey] = {
        dictionaryPath: nestedResult.dictionaryPath,
        dictionary: nestedResult.dictionary,
      };
    }
  }

  let dynamicDictionaries: LocalizedDictionaryOutput | null = null;

  if (Object.keys(dictionariesToBuildDynamic).length > 0) {
    dynamicDictionaries = await writeDynamicDictionary(
      dictionariesToBuildDynamic,
      configuration,
      formats,
      nestedDictionaryGraph
    );
  }

  if (Object.keys(qualifiedDictionariesToBuildDynamic).length > 0) {
    await writeDynamicQualifiedDictionaries(
      qualifiedDictionariesToBuildDynamic,
      configuration,
      formats
    );
  }

  let fetchDictionaries: LocalizedDictionaryOutput | null = null;

  if (dynamicDictionaries && keysToBuildFetch.size > 0) {
    const dictionariesToBuildFetch: LocalizedDictionaryOutput = {};

    for (const key of keysToBuildFetch) {
      if (dynamicDictionaries[key]) {
        dictionariesToBuildFetch[key] = dynamicDictionaries[key];
      }
    }

    if (Object.keys(dictionariesToBuildFetch).length > 0) {
      fetchDictionaries = await writeFetchDictionary(
        dictionariesToBuildFetch,
        configuration,
        formats,
        nestedDictionaryGraph
      );
    }
  }

  return {
    unmergedDictionaries,
    mergedDictionaries,
    dynamicDictionaries,
    fetchDictionaries,
  };
};
