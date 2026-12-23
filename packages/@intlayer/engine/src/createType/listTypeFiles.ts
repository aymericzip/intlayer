import type { IntlayerConfig } from '@intlayer/types/config';
import fg from 'fast-glob';

/** Lists the type file of each dictionary, without the module augmentation. */
export const listTypeFiles = (
  configuration: IntlayerConfig
): Promise<string[]> =>
  fg(`${fg.convertPathToPattern(configuration.system.typesDir)}/*.ts`, {
    ignore: ['**/*.d.ts'],
  });
