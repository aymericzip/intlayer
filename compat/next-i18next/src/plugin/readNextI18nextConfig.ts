import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

/**
 * `env` key carrying the runtime options to the bundle. Read back as the
 * literal `process.env.INTLAYER_NEXT_I18NEXT_CONFIG` in
 * `src/nextI18nextConfig.ts`.
 */
export const NEXT_I18NEXT_CONFIG_ENV_KEY = 'INTLAYER_NEXT_I18NEXT_CONFIG';

/** next-i18next's default config location, relative to the project root. */
const DEFAULT_CONFIG_PATH = './next-i18next.config.js';

/** Config keys the compat runtime reads; the rest stays out of the bundle. */
const RUNTIME_OPTION_KEYS = [
  'defaultNS',
  'fallbackNS',
  'keySeparator',
  'nsSeparator',
] as const;

type NextI18nextUserConfig = Record<string, unknown> & {
  interpolation?: { escapeValue?: unknown };
};

/**
 * Loads `next-i18next.config.js` the way next-i18next's
 * `serverSideTranslations` does and keeps the options the compat runtime
 * needs, so they can be inlined at build time instead of read from disk at
 * runtime.
 *
 * @param configPath - Config path; defaults to `I18NEXT_DEFAULT_CONFIG_PATH`,
 * then `./next-i18next.config.js`.
 * @returns The runtime options, or `undefined` when there is no config file or
 * it sets none of them.
 */
export const readNextI18nextRuntimeOptions = (
  configPath: string = process.env.I18NEXT_DEFAULT_CONFIG_PATH ??
    DEFAULT_CONFIG_PATH
): Record<string, unknown> | undefined => {
  const absoluteConfigPath = resolve(configPath);
  if (!existsSync(absoluteConfigPath)) return undefined;

  const loadedModule = createRequire(absoluteConfigPath)(absoluteConfigPath);
  const userConfig = (
    loadedModule?.__esModule && 'default' in loadedModule
      ? loadedModule.default
      : loadedModule
  ) as NextI18nextUserConfig | undefined;

  const runtimeOptions: Record<string, unknown> = {};
  for (const optionKey of RUNTIME_OPTION_KEYS) {
    if (userConfig?.[optionKey] !== undefined) {
      runtimeOptions[optionKey] = userConfig[optionKey];
    }
  }

  const escapeValue = userConfig?.interpolation?.escapeValue;
  if (typeof escapeValue === 'boolean') {
    runtimeOptions.interpolation = { escapeValue };
  }

  return Object.keys(runtimeOptions).length > 0 ? runtimeOptions : undefined;
};
