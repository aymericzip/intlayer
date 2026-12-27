import { join } from 'node:path';
import {
  COMPAT_ALIASES_BY_PACKAGE,
  REACT_INTL_CALLERS,
} from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import { runOnce } from '@intlayer/engine/utils';
import type { PluginOption } from 'vite';
import { intlayer } from 'vite-intlayer';

/**
 * A Vite plugin for react-intl compat that wraps vite-intlayer
 * and injects a resolve alias mapping `react-intl` to
 * `@intlayer/react-intl`.
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import { reactIntl } from '@intlayer/react-intl/plugin';
 *
 * export default defineConfig({
 *   plugins: [reactIntl()],
 * });
 * ```
 */
export const reactIntl = (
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
    compatCallers: [...(options?.compatCallers ?? []), ...REACT_INTL_CALLERS],
  });

  const compatPlugin: PluginOption = {
    name: 'vite-react-intl-compat-plugin',
    config: () => ({
      resolve: {
        alias: COMPAT_ALIASES_BY_PACKAGE['@intlayer/react-intl'],
      },
    }),
  };

  return [
    ...(Array.isArray(basePlugins) ? basePlugins : [basePlugins]),
    compatPlugin,
  ];
};

/** @deprecated Use {@link reactIntl} instead. */
export const reactIntlVitePlugin = reactIntl;

export default reactIntl;
