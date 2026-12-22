import { join } from 'node:path';
import {
  type CallerDescriptor,
  requiresDictionaryRegistry,
} from '@intlayer/config/callers';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { resolveCompatCallers } from '@intlayer/config/utils';
import { getNestedDictionaryGraph } from '@intlayer/core/dictionaryManipulator';
import { buildComponentFilesList } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { OptimizePluginOptions } from './babel-plugin-intlayer-optimize';

type GetOptimizePluginOptionsParams = {
  /**
   * Configuration options for loading intlayer config
   */
  configOptions?: GetConfigurationOptions;
  /**
   * Pre-loaded dictionaries (optional - will be loaded if not provided)
   */
  dictionaries?: Dictionary[];
  /**
   * Whether the current transform is for an SSR bundle. When using Babel
   * directly (e.g. in `babel.config.js`), forward the bundler's server flag
   * here so SSR-specific static dictionary transforms apply.
   */
  isServer?: boolean;
  /**
   * Callers of compat adapters, added to those of the adapters installed in
   * the project (`@intlayer/react-i18next`, `@intlayer/vue-i18n`…).
   */
  compatCallers?: readonly CallerDescriptor[];
  /**
   * Override specific options
   */
  overrides?: Partial<OptimizePluginOptions>;
};

/**
 * Load dictionaries from the `@intlayer/entry` package
 */
const loadDictionaries = (config: IntlayerConfig): Dictionary[] => {
  try {
    // Dynamic require to avoid build-time dependency issues
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getDictionaries } = require('@intlayer/entry');
    const dictionariesRecord = getDictionaries(config);

    return Object.values(dictionariesRecord);
  } catch {
    // If `@intlayer/entry` is not available, return empty array
    return [];
  }
};

/**
 * Get the options for the Intlayer Babel optimization plugin
 * This function loads the Intlayer configuration and returns the paths
 * needed for dictionary optimization and import rewriting.
 */
export const getOptimizePluginOptions = (
  params?: GetOptimizePluginOptionsParams
): OptimizePluginOptions => {
  const {
    configOptions,
    dictionaries: providedDictionaries,
    isServer,
    compatCallers: customCompatCallers,
    overrides,
  } = params ?? {};

  const config = getConfiguration(configOptions);
  const {
    baseDir,
    mainDir,
    dictionariesDir,
    unmergedDictionariesDir,
    dynamicDictionariesDir,
    fetchDictionariesDir,
  } = config.system;
  const importMode = config.dictionary?.importMode;
  const optimize = config.build.optimize;

  const dictionariesEntryPath = join(mainDir, 'dictionaries.mjs');
  const unmergedDictionariesEntryPath = join(
    mainDir,
    'unmerged_dictionaries.mjs'
  );
  const dynamicDictionariesEntryPath = join(
    mainDir,
    'dynamic_dictionaries.mjs'
  );
  const fetchDictionariesEntryPath = join(mainDir, 'fetch_dictionaries.mjs');

  const filesListPattern = buildComponentFilesList(config);

  const filesList = [
    ...filesListPattern,
    dictionariesEntryPath, // should add dictionariesEntryPath to replace it by an empty object if import made dynamic
  ];

  // Load dictionaries if not provided
  const dictionaries = providedDictionaries ?? loadDictionaries(config);

  const dictionaryModeMap: Record<
    string,
    'static' | 'dynamic' | 'fetch' | undefined
  > = {};

  dictionaries.forEach((dictionary) => {
    dictionaryModeMap[dictionary.key] = dictionary.importMode ?? importMode;
  });

  // Dictionaries holding `nest()` references: their static import is re-pointed
  // at the companion module carrying the nest targets.
  const nestingDictionaryKeys = [
    ...getNestedDictionaryGraph(dictionaries).keys(),
  ];

  const compatCallers = resolveCompatCallers(customCompatCallers, baseDir);

  return {
    optimize,
    dictionariesDir,
    dictionariesEntryPath,
    unmergedDictionariesDir,
    unmergedDictionariesEntryPath,
    dynamicDictionariesDir,
    dynamicDictionariesEntryPath,
    fetchDictionariesDir,
    fetchDictionariesEntryPath,
    // Compat calls the plugin cannot bind read the runtime registry
    replaceDictionaryEntry: !requiresDictionaryRegistry(compatCallers),
    compatCallers,
    nestingDictionaryKeys,
    importMode,
    dictionaryModeMap,
    filesList,
    isServer,
    ...overrides,
  };
};
