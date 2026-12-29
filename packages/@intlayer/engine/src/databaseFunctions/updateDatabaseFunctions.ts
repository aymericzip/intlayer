import type { IntlayerConfig } from '@intlayer/types/config';
import { writeDatabaseEntries } from '../createDictionaryEntryPoint/writeDatabaseEntries';
import { createModuleAugmentation } from '../createType/createModuleAugmentation';
import { listDatabaseFunctions } from './databaseFunctions';

/**
 * Updates the generated entries and types after a change to the `.db` files.
 * They stay as they were when a name or a key is invalid.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @throws See {@link listDatabaseFunctions}.
 */
export const updateDatabaseFunctions = async (
  configuration: IntlayerConfig
): Promise<void> => {
  const databaseFunctions = await listDatabaseFunctions(configuration);

  // Types first: the bundler reloads once the entries are written
  await createModuleAugmentation(configuration, databaseFunctions);
  await writeDatabaseEntries(
    configuration,
    configuration.system.outputFormat,
    databaseFunctions
  );
};
