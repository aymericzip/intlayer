import { normalize } from 'node:path';
import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import { buildDictionary } from './buildIntlayerDictionary/buildIntlayerDictionary';
import { runAfterBuild } from './catalog/runAfterBuild';
import { cleanRemovedContentDeclaration } from './cleanRemovedContentDeclaration';
import { createTypes } from './createType';
import { createModuleAugmentation } from './createType/createModuleAugmentation';
import { formatDictionaries } from './formatDictionary';
import { listContentFiles } from './listDictionariesPath';
import { loadLocalDictionaries } from './loadDictionaries/loadLocalDictionaries';
import { formatPath } from './utils/formatter';

export const handleUnlinkedContentDeclarationFile = async (
  filePath: string,
  config: IntlayerConfig
) => {
  const appLogger = getAppLogger(config);

  // Process the file with the functionToRun
  appLogger(`Unlinked detected: ${formatPath(filePath)}`, {
    isVerbose: true,
  });

  const files: string[] = await listContentFiles(config);

  const existingFiles = files.filter(
    (file) => normalize(file) !== normalize(filePath)
  );

  const localeDictionaries = await formatDictionaries(
    await loadLocalDictionaries(existingFiles, config)
  );

  await cleanRemovedContentDeclaration(filePath, [], config);

  const dictionariesOutput = await buildDictionary(localeDictionaries, config);

  const dictionariesToBuild = Object.values(
    dictionariesOutput?.mergedDictionaries ?? {}
  ).map((dictionary) => dictionary.dictionary);

  await createTypes(dictionariesToBuild, config);

  appLogger('Dictionaries rebuilt', {
    isVerbose: true,
  });

  await createModuleAugmentation(config);

  appLogger('Module augmentation built', {
    isVerbose: true,
  });

  await runAfterBuild(dictionariesOutput, config);
};
