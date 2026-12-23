import { IMPORT_MODE } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, ImportMode } from '@intlayer/types/dictionary';

/**
 * Whether the build optimisation runs: production builds only, unless
 * `build.optimize` turns it off.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 * @param env - Vite command the plugins are resolved for.
 */
export const isOptimizedBuild = (
  intlayerConfig: IntlayerConfig,
  env: { command: string }
): boolean =>
  env.command === 'build' && intlayerConfig.build.optimize !== false;

/**
 * Whether a feature is reading the content under its declared field names,
 * which rules out renaming them: the visual editor resolves its `keyPath`
 * against the unmerged dictionaries, and `intlayer live` serves the original
 * names. Purging and whitespace compaction stay active.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const needsOriginalFieldNames = (
  intlayerConfig: IntlayerConfig
): boolean =>
  intlayerConfig.editor.enabled || intlayerConfig.liveContent.enabled;

/**
 * Whether `build.minify` also renames the content fields.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const isFieldRenameEnabled = (intlayerConfig: IntlayerConfig): boolean =>
  !!intlayerConfig.build.minify && !needsOriginalFieldNames(intlayerConfig);

/**
 * Import mode of each dictionary: its own, the configured one, the default.
 *
 * @param dictionaries - Merged dictionaries.
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const getImportModeByDictionaryKey = (
  dictionaries: readonly Dictionary[],
  intlayerConfig: IntlayerConfig
): Record<string, ImportMode> =>
  Object.fromEntries(
    dictionaries.map((dictionary) => [
      dictionary.key,
      dictionary.importMode ??
        intlayerConfig.dictionary?.importMode ??
        IMPORT_MODE,
    ])
  );
