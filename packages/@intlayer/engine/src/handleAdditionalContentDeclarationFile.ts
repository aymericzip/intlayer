import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import { buildDictionary } from './buildIntlayerDictionary/buildIntlayerDictionary';
import { runAfterBuild } from './catalog/runAfterBuild';
import { createDictionaryEntryPoint } from './createDictionaryEntryPoint/createDictionaryEntryPoint';
import { createModuleAugmentation, createTypes } from './createType/index';
import { formatDictionaries } from './formatDictionary';
import { loadLocalDictionaries } from './loadDictionaries/loadLocalDictionaries';
import { formatPath } from './utils/formatter';

export const handleAdditionalContentDeclarationFile = async (
  filePath: string,
  config: IntlayerConfig
) => {
  const appLogger = getAppLogger(config);

  // Process the file with the functionToRun
  appLogger(`Additional file detected: ${formatPath(filePath)}`, {
    isVerbose: true,
  });

  const localeDictionaries = await formatDictionaries(
    await loadLocalDictionaries(filePath, config)
  );

  const dictionariesOutput = await buildDictionary(localeDictionaries, config);

  const dictionariesToBuild = Object.values(
    dictionariesOutput?.mergedDictionaries ?? {}
  ).map((dictionary) => dictionary.dictionary);

  await createTypes(dictionariesToBuild, config);

  await createDictionaryEntryPoint(config);

  appLogger('Dictionaries built', {
    isVerbose: true,
  });

  await createModuleAugmentation(config);

  appLogger('Module augmentation built', {
    isVerbose: true,
  });

  await runAfterBuild(dictionariesOutput, config);
};
