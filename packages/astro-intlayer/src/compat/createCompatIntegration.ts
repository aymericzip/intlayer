import {
  type AliasedCompatPackage,
  COMPAT_ALIASES_BY_PACKAGE,
} from '@intlayer/config/callers';
import type { AstroIntegration } from 'astro';
import { type IntlayerIntegrationOptions, intlayer } from '../index';

/** Name of the base integration, and prefix of the compat ones. */
const BASE_INTEGRATION_NAME = 'astro-intlayer';

/**
 * Name of the integration that sets Intlayer up: `intlayer()` when the config
 * lists it, otherwise the first compat integration.
 */
const getSetupOwnerName = (
  integrations: readonly AstroIntegration[]
): string | undefined => {
  const names = integrations.map(({ name }) => name);

  return names.includes(BASE_INTEGRATION_NAME)
    ? BASE_INTEGRATION_NAME
    : names.find((name) => name.startsWith(`${BASE_INTEGRATION_NAME}/`));
};

/** Creates the Astro integration of a compat adapter. */
export type CompatIntegration = (
  options?: IntlayerIntegrationOptions
) => AstroIntegration;

/**
 * Builds the Astro counterpart of an adapter's Vite plugin: it runs the
 * `intlayer()` integration and redirects the imports of the original library
 * to the adapter.
 *
 * Several of them can be combined, with or without `intlayer()`, for islands
 * using different libraries: Intlayer is set up once.
 */
export const createCompatIntegration = (
  compatPackage: AliasedCompatPackage
): CompatIntegration => {
  const name = `${BASE_INTEGRATION_NAME}/${compatPackage.replace('@intlayer/', '')}`;

  return (options) => {
    const { hooks: baseHooks } = intlayer(options);
    let isSetupOwner = false;

    return {
      name,
      hooks: {
        'astro:config:setup': async (setupOptions) => {
          const { config, updateConfig } = setupOptions;

          isSetupOwner = getSetupOwnerName(config.integrations) === name;

          if (isSetupOwner) {
            await baseHooks['astro:config:setup']?.(setupOptions);
          }

          updateConfig({
            vite: {
              resolve: { alias: COMPAT_ALIASES_BY_PACKAGE[compatPackage] },
            },
          });
        },
        'astro:build:done': async (buildOptions) => {
          if (isSetupOwner) {
            await baseHooks['astro:build:done']?.(buildOptions);
          }
        },
      },
    };
  };
};
