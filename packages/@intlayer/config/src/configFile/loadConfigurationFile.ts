import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, resolve } from 'node:path';
import type { CustomIntlayerConfig } from '@intlayer/types/config';
import { createDefu } from 'defu';
import {
  type LoadExternalFileOptions,
  loadExternalFileSync,
} from '../loadExternalFile/loadExternalFile';
import { colorizePath, logger } from '../logger';
import { configESMxCJSRequire } from '../utils/ESMxCJSHelpers';
import { withNormalizedContentRules } from './normalizeContentRules';

type LoadConfigurationFileOptions = Omit<
  LoadExternalFileOptions,
  'configuration'
>;

export type LoadConfigurationFileResult = {
  /** The configuration, merged over its presets. */
  configuration: CustomIntlayerConfig | undefined;
  /** Absolute paths of the preset files merged in, nested ones included. */
  presetFilePaths: string[];
};

const getAliases = (options?: LoadConfigurationFileOptions) => {
  // Can fail if CJS hot removed from the module (e.g. in Tanstack Start + Nitro)
  try {
    return {
      ...options?.aliases,
      // Replace intlayer with @intlayer/types to avoid circular dependency intlayer -> @intlayer/config -> intlayer
      intlayer: configESMxCJSRequire.resolve('@intlayer/types'),
    };
  } catch {
    return options?.aliases;
  }
};

/**
 * Deep merges configurations, the first argument taking precedence. Arrays are
 * replaced rather than concatenated, so a project's `locales` override its
 * preset's instead of adding to them.
 */
const mergeConfigurations = createDefu((target, key, value) => {
  if (!Array.isArray(value)) return false;

  target[key as keyof typeof target] = value;

  return true;
});

/**
 * Resolves a preset from the file declaring it: a path, or a package
 * specifier (e.g. `@scope/package/intlayer-config`) resolved through the
 * package's `exports`, falling back to a path.
 */
const resolvePresetFilePath = (
  presetPath: string,
  configFilePath: string
): string => {
  const presetFilePath = resolve(dirname(configFilePath), presetPath);

  if (presetPath.startsWith('.') || isAbsolute(presetPath)) {
    return presetFilePath;
  }

  try {
    return createRequire(configFilePath).resolve(presetPath);
  } catch {
    return presetFilePath;
  }
};

const loadConfigurationWithPresets = (
  configFilePath: string,
  options: LoadConfigurationFileOptions | undefined,
  loadedFilePaths: Set<string>
): CustomIntlayerConfig | undefined => {
  const configuration: CustomIntlayerConfig | undefined =
    withNormalizedContentRules(
      loadExternalFileSync(configFilePath, {
        ...options,
        aliases: getAliases(options),
      })
    );

  if (!configuration?.preset) return configuration;

  const { preset, ...ownConfiguration } = configuration;

  // Merged in order, so a later preset overrides an earlier one
  const presetsConfiguration = [preset]
    .flat()
    .reduce<CustomIntlayerConfig>((mergedConfiguration, presetPath) => {
      const presetFilePath = resolvePresetFilePath(presetPath, configFilePath);

      // Each file is merged once, which also ends circular presets
      if (loadedFilePaths.has(presetFilePath)) return mergedConfiguration;

      if (!existsSync(presetFilePath)) {
        logger(
          `Preset ${colorizePath(presetPath)} declared in ${colorizePath(configFilePath)} not found`,
          { level: 'error' }
        );
        return mergedConfiguration;
      }

      loadedFilePaths.add(presetFilePath);

      const presetConfiguration = loadConfigurationWithPresets(
        presetFilePath,
        options,
        loadedFilePaths
      );

      return presetConfiguration
        ? mergeConfigurations(presetConfiguration, mergedConfiguration)
        : mergedConfiguration;
    }, {});

  return mergeConfigurations(ownConfiguration, presetsConfiguration);
};

/**
 * Load the configuration file from the given path, merged over the
 * configuration files its `preset` field points to.
 * Example of configuration file: intlayer.config.js
 *
 * Accepts JSON, JS, MJS and TS files as configuration
 */
export const loadConfigurationFile = (
  configFilePath: string,
  options?: LoadConfigurationFileOptions
): LoadConfigurationFileResult => {
  const loadedFilePaths = new Set([configFilePath]);

  const configuration = loadConfigurationWithPresets(
    configFilePath,
    options,
    loadedFilePaths
  );

  // The first entry is the configuration file itself
  return { configuration, presetFilePaths: [...loadedFilePaths].slice(1) };
};
