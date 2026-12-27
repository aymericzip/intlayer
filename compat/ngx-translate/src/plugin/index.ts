import { join } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { getConfiguration } from '@intlayer/config/node';
import { runOnce } from '@intlayer/engine/utils';
import type { PluginOption } from 'vite';
import { intlayer } from 'vite-intlayer';
import { NGX_TRANSLATE_BUILD_CALLERS } from '../buildCallers';
import { linkPartialDeclarationsPlugin } from './linkPartialDeclarations';

export { NGX_TRANSLATE_BUILD_CALLERS };

/**
 * Vite plugin for Angular apps built with Vite (Analog): wraps vite-intlayer,
 * aliases `@ngx-translate/core` to `@intlayer/ngx-translate` and links the
 * Angular declarations of that package.
 *
 * Angular CLI apps use `@intlayer/ngx-translate/esbuild` instead.
 */
export const ngxTranslate = (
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
    compatCallers: [
      ...(options?.compatCallers ?? []),
      ...NGX_TRANSLATE_BUILD_CALLERS,
    ],
  });

  const compatPlugin: PluginOption = {
    name: 'vite-ngx-translate-compat-plugin',
    config: () => ({
      resolve: {
        alias: {
          '@ngx-translate/core': '@intlayer/ngx-translate',
        },
      },
    }),
  };

  return [
    ...(Array.isArray(basePlugins) ? basePlugins : [basePlugins]),
    compatPlugin,
    linkPartialDeclarationsPlugin(),
  ];
};

/** @deprecated Use {@link ngxTranslate} instead. */
export const ngxTranslateVitePlugin = ngxTranslate;

export default ngxTranslate;
