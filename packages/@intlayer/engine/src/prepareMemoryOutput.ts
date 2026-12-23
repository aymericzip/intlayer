import { getProjectRequire, setMemoryOutput } from '@intlayer/config/utils';
import {
  attachRemoteFlagDefinitions,
  buildFlagDefinitions,
  resolveFlagValues,
} from '@intlayer/core/flags';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { DictionaryRegistry } from '@intlayer/types/module_augmentation';
import { mergeDeclarations } from './buildIntlayerDictionary/writeMergedDictionary';
import { groupDictionariesByKey } from './buildIntlayerDictionary/writeUnmergedDictionary';
import { readFlagValuesFile } from './createDictionaryEntryPoint/writeFlags';
import { filterInvalidDictionaries } from './filterInvalidDictionaries';
import { listDictionaries } from './listDictionariesPath';
import { loadDictionaries } from './loadDictionaries/loadDictionaries';
import {
  fetchRemoteFlags,
  getRemoteFlagState,
} from './remoteFlags/remoteFlags';

/**
 * Builds the dictionaries and the flags of a project without writing to disk,
 * for `@intlayer/entry` to serve them in this process.
 *
 * Only what a server reads is built: no types, no per-locale chunks, none of
 * the entries bundlers import.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @returns The number of dictionaries built. With none, nothing is stored.
 */
export const prepareMemoryOutput = async (
  configuration: IntlayerConfig
): Promise<number> => {
  const {
    localDictionaries,
    remoteDictionaries,
    ruleDictionaries,
    pluginDictionaries,
  } = await loadDictionaries(
    await listDictionaries(configuration),
    configuration,
    {
      // The installed package: its bundle is written to the cache directory
      bundleFilePath: getProjectRequire(configuration.system.baseDir).resolve(
        'intlayer'
      ),
    }
  );

  // Same order as `prepareIntlayer`: it decides between equal priorities
  const declarationsByKey = groupDictionariesByKey(
    filterInvalidDictionaries(
      [
        ...localDictionaries,
        ...remoteDictionaries,
        ...ruleDictionaries,
        ...pluginDictionaries,
      ],
      configuration,
      { checkSchema: true }
    )
  );
  const dictionaries = Object.fromEntries(
    Object.entries(declarationsByKey).map(([key, declarations]) => [
      key,
      mergeDeclarations(declarations, configuration),
    ])
  );
  const dictionaryCount = Object.keys(dictionaries).length;

  if (dictionaryCount === 0) return 0;

  const flagDeclarations = configuration.flags ?? {};
  const remoteFlags = await fetchRemoteFlags(configuration);
  const remoteState =
    remoteFlags && getRemoteFlagState(flagDeclarations, remoteFlags);

  setMemoryOutput(configuration.system.mainDir, {
    dictionaries: dictionaries as unknown as DictionaryRegistry,
    flagValues: {
      ...resolveFlagValues(flagDeclarations, [
        remoteState?.values,
        await readFlagValuesFile(configuration),
      ]),
      ...remoteState?.contentFlagValues,
    },
    flagDefinitions: attachRemoteFlagDefinitions(
      buildFlagDefinitions(configuration.experiments),
      remoteState?.definitions
    ),
  });

  return dictionaryCount;
};
