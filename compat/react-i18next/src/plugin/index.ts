import { join } from 'node:path';
import {
  COMPAT_ALIASES_BY_PACKAGE,
  I18NEXT_CALLERS,
  REACT_I18NEXT_CALLERS,
} from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import { runOnce } from '@intlayer/engine/utils';
import type { PluginOption } from 'vite';
import { intlayer } from 'vite-intlayer';

/**
 * A Vite plugin for react-i18next compat that wraps vite-intlayer
 * and configures resolve aliases for react-i18next and i18next.
 */
export const reactI18next = (
  options?: Parameters<typeof intlayer>[0]
): PluginOption[] => {
  const intlayerConfig = getConfiguration();
  const appLogger = getAppLogger(intlayerConfig);

  runOnce(
    join(
      intlayerConfig.system.baseDir,
      '.intlayer',
      'cache',
      'intlayer-issues-invitation.lock'
    ),
    () => {
      appLogger([
        colorize(
          'Please report any issues you met on GitHub:',
          ANSIColors.GREY
        ),
        colorize(
          'https://github.com/aymericzip/intlayer/issues',
          ANSIColors.GREY_LIGHT
        ),
      ]);
    },
    {
      cacheTimeoutMs: 1000 * 60 * 60, // 1 hour
    }
  );

  const basePlugins = intlayer({
    ...options,
    // `i18next` is aliased too, so its callers (`i18n.getFixedT`) are analysed
    compatCallers: [
      ...(options?.compatCallers ?? []),
      ...REACT_I18NEXT_CALLERS,
      ...I18NEXT_CALLERS,
    ],
  });

  const compatPlugin: PluginOption = {
    name: 'vite-react-i18next-compat-plugin',
    config: () => {
      return {
        resolve: {
          alias: COMPAT_ALIASES_BY_PACKAGE['@intlayer/react-i18next'],
        },
      };
    },
  };

  return [
    ...(Array.isArray(basePlugins) ? basePlugins : [basePlugins]),
    compatPlugin,
  ];
};

/** @deprecated Use {@link reactI18next} instead. */
export const reactI18nextVitePlugin = reactI18next;

export default reactI18next;
