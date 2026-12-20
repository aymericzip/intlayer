import { getAppLogger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  MergedDictionaryOutput,
  UnmergedDictionaryOutput,
} from '@intlayer/types/plugin';
import { getEnginePlugins } from './getEnginePlugins';

/**
 * Lets the sources of the content (message files, adapters, plugins) write
 * back what the build merged.
 *
 * A failing write-back, such as a network error of a remote target, is
 * reported but does not invalidate the dictionaries already built.
 */
export const runAfterBuild = async (
  dictionaries: {
    unmergedDictionaries: UnmergedDictionaryOutput;
    mergedDictionaries: MergedDictionaryOutput;
  },
  configuration: IntlayerConfig
): Promise<void> => {
  for (const plugin of await getEnginePlugins(configuration)) {
    try {
      await plugin.afterBuild?.({ dictionaries, configuration });
    } catch (error) {
      getAppLogger(configuration)(
        [
          `Plugin ${plugin.name} afterBuild failed:`,
          error instanceof Error ? error.message : String(error),
        ],
        { level: 'error' }
      );
    }
  }
};
