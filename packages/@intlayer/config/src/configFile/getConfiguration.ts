import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import type {
  CustomIntlayerConfig,
  IntlayerConfig,
  LogFunctions,
} from '@intlayer/types/config';
import type { LoadExternalFileOptions } from '../loadExternalFile/loadExternalFile';
import type { SandBoxContextOptions } from '../loadExternalFile/parseFileContent';
import { cacheMemory } from '../utils/cacheMemory';
import { getPackageJsonPath } from '../utils/getPackageJsonPath';
import { getStorageAttributes } from '../utils/getStorageAttributes';
import { mergeDefaults } from '../utils/mergeDefaults';
import { syncBackendURL } from '../utils/syncBackendURL';
import {
  buildConfigurationFields,
  buildSystemFields,
} from './buildConfigurationFields';
import { applyEditorServerOverride } from './editorServerOverride';
import { loadConfigurationFile } from './loadConfigurationFile';
import { setV9ConfigurationKeys } from './movedConfigurationKeys';
import { resolveContentConfig } from './normalizeContentRules';
import { searchConfigurationFile } from './searchConfigurationFile';

export type GetConfigurationOptions = {
  baseDir?: string;
  override?: CustomIntlayerConfig;
  // Dotenv options
  env?: string;
  envFile?: string;
  // Log functions
  logFunctions?: LogFunctions;
  // Require function
  require?: NodeJS.Require;
  // cache
  cache?: boolean;
  // Build options for TypeScript transpilation (e.g. custom esbuild instance)
  buildOptions?: LoadExternalFileOptions['buildOptions'];
} & Omit<SandBoxContextOptions, 'projectRequire'>;

export type GetConfigurationAndFilePathResult = {
  configuration: IntlayerConfig;
  customConfiguration: CustomIntlayerConfig | undefined;
  numCustomConfiguration: number;
  configurationFilePath: string | undefined;
  /** Absolute paths of the preset files merged into the configuration. */
  presetFilePaths: string[];
};

/**
 * Applies the editor server override outside the cache: the editor server
 * sets it once listening, after its configuration was first read.
 */
const withEditorServerOverride = (
  result: GetConfigurationAndFilePathResult
): GetConfigurationAndFilePathResult => {
  const configuration = applyEditorServerOverride(result.configuration);

  setV9ConfigurationKeys(configuration, result.customConfiguration);

  return configuration === result.configuration
    ? result
    : { ...result, configuration };
};

/**
 * Get the configuration for the intlayer by reading the configuration file (e.g. intlayer.config.js)
 */
export const getConfigurationAndFilePath = (
  options?: GetConfigurationOptions
): GetConfigurationAndFilePathResult => {
  let baseDir: string | undefined;

  try {
    // Can fail in some environments (e.g. MCP server, VScode extension)
    baseDir = options?.baseDir ?? getPackageJsonPath().baseDir;
  } catch (_err) {
    // Return default config if the package.json is not found
    return {
      configuration: buildConfigurationFields(
        {},
        options?.baseDir,
        options?.logFunctions
      ),
      customConfiguration: undefined,
      numCustomConfiguration: 0,
      configurationFilePath: undefined,
      presetFilePaths: [],
    };
  }

  const cachedConfiguration =
    cacheMemory.get<GetConfigurationAndFilePathResult>(options);

  if (cachedConfiguration) return withEditorServerOverride(cachedConfiguration);

  // Search for configuration files
  const { configurationFilePath, numCustomConfiguration } =
    searchConfigurationFile(baseDir);

  let storedConfiguration: IntlayerConfig;
  let customConfiguration: CustomIntlayerConfig | undefined;
  let presetFilePaths: string[] = [];

  if (configurationFilePath) {
    // Load the custom configuration, merged over its presets
    ({ configuration: customConfiguration, presetFilePaths } =
      loadConfigurationFile(configurationFilePath, {
        // Imports resolve from the file, not the working directory
        projectRequire:
          options?.require ?? createRequire(configurationFilePath),
        // Dotenv options
        envVarOptions: {
          env: options?.env,
          envFile: options?.envFile,
        },
        // Sandbox context additional variables
        additionalEnvVars: options?.additionalEnvVars,
        aliases: options?.aliases,
        // Build options for TypeScript transpilation (e.g. custom esbuild instance)
        buildOptions: options?.buildOptions,
      }));

    // A relative `system.baseDir` is read from the configuration file
    const configuredBaseDir = customConfiguration?.system?.baseDir;

    // Save the configuration to avoid reading the file again
    storedConfiguration = buildConfigurationFields(
      customConfiguration,
      options?.baseDir ??
        (configuredBaseDir &&
          resolve(dirname(configurationFilePath), configuredBaseDir)),
      options?.logFunctions
    );
  } else {
    // No configuration file found, use default configuration
    storedConfiguration = buildConfigurationFields(
      {},
      options?.baseDir,
      options?.logFunctions
    );
  }

  // Log warning if multiple configuration files are found
  const projectRequireConfig: CustomIntlayerConfig = options?.require
    ? {
        build: {
          require: options?.require,
          cache: options?.cache,
        },
      }
    : {};

  const configWithProjectRequire = mergeDefaults(
    projectRequireConfig,
    storedConfiguration
  ) as IntlayerConfig;

  const { content: overriddenContent, ...override } = syncBackendURL(
    options?.override ?? {}
  );

  const configuration = mergeDefaults(
    override,
    configWithProjectRequire
  ) as IntlayerConfig;

  // The folders derive from `system.dir`: an overridden `system` is resolved
  // again, so that `dir` moves them all and `outputFormat` replaces the list
  if (override.system) {
    configuration.system = buildSystemFields(
      override.system.baseDir ?? configWithProjectRequire.system.baseDir,
      { ...customConfiguration?.system, ...override.system }
    );
  }

  // The runtime reads the processed storage: a raw one would hold no cookie nor
  // header, and lose the locale of the request
  if (override.routing?.storage !== undefined) {
    configuration.routing = {
      ...configuration.routing,
      storage: getStorageAttributes(override.routing.storage),
    };
  }

  // `mergeDefaults` concatenates arrays, while overridden rules replace the others
  if (overriddenContent) {
    configuration.content = resolveContentConfig(
      overriddenContent,
      configuration.system.baseDir
    );
  }

  cacheMemory.set(options, {
    configuration,
    customConfiguration,
    numCustomConfiguration,
    configurationFilePath,
    presetFilePaths,
  });

  return withEditorServerOverride({
    configuration,
    customConfiguration,
    numCustomConfiguration,
    configurationFilePath,
    presetFilePaths,
  });
};

/**
 * Get the configuration for the intlayer by reading the configuration file (e.g. intlayer.config.js)
 */
export const getConfiguration = (
  options?: GetConfigurationOptions
): IntlayerConfig => getConfigurationAndFilePath(options).configuration;
