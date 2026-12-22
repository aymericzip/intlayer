import { join } from 'node:path';
import {
  type CompiledDictionaryJson,
  type PruneContext,
  purgeCompiledDictionary,
} from '@intlayer/babel';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import { formatPath, runOnce } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin, PluginOption } from 'vite';
import { settleCompilerDictionaryUsage } from './intlayerCompiledUsagePlugin';

/**
 * Returns the Vite plugin that removes unused content fields from compiled
 * dictionary JSON files during a production build.
 *
 * Targets:
 *   - `<dictionariesDir>/**\/*.json`          – static all-locale dictionaries
 *   - `<dynamicDictionariesDir>/**\/*.json`   – per-locale dynamic dictionaries
 *   - `<fetchDictionariesDir>/**\/*.json`     – per-locale fetch dictionaries
 *
 * Decision table for each dictionary JSON:
 *
 *   | condition                                      | action          |
 *   |------------------------------------------------|-----------------|
 *   | key in `dictionariesWithEdgeCases`             | skip (warn once)|
 *   | JSON parse error / missing key field           | skip + warn     |
 *   | unrecognised content structure                 | skip + warn     |
 *   | analysis incomplete + key not in usage map     | skip + warn     |
 *   | usage = 'all' (spread / untracked variable)   | skip prune      |
 *   | usage = Set<string>                            | prune fields    |
 *
 * Pruned dictionaries are returned as compact JSON (minification is handled
 * separately by `intlayerMinifyPlugin`).
 *
 * Pruning stays compatible with the visual editor: the editor resolves every
 * edit through `dictionaryKey` + `keyPath` against the unmerged dictionaries
 * entry, which this plugin never touches, and a pruned field is one no source
 * file reads — so it is never rendered and never selectable in the page.
 *
 * @param intlayerConfig - Resolved intlayer configuration.
 * @param pruneContext   - Shared state produced by the usage analyser that
 *                         runs inside `intlayerOptimizePlugin`.
 */
export const intlayerPrune = (
  intlayerConfig: IntlayerConfig,
  pruneContext: PruneContext
): PluginOption[] => {
  const logger = getAppLogger(intlayerConfig);

  const { optimize, purge } = intlayerConfig.build;

  const { cacheDir } = intlayerConfig.system;
  // Vite module ids use forward slashes, the configured dirs native separators
  const dictionariesDir = normalizePath(intlayerConfig.system.dictionariesDir);
  const dynamicDictionariesDir = normalizePath(
    intlayerConfig.system.dynamicDictionariesDir
  );
  const fetchDictionariesDir = normalizePath(
    intlayerConfig.system.fetchDictionariesDir
  );

  /**
   * Tracks dictionary keys whose "pruned fields" log has already been emitted
   * during this build session.  Using an in-memory Set (instead of `runOnce`
   * file locks) avoids race conditions when client and SSR environments run
   * transforms concurrently — JavaScript's single-threaded event loop ensures
   * the `.has` / `.add` pair is always atomic.
   */
  const loggedPrunedDictionaryKeys = new Set<string>();

  /**
   * Accumulated statistics for the build summary.
   */
  const prunedFieldsCountPerDictionary = new Map<string, number>();

  const isDictionaryJsonFile = (absoluteFilePath: string): boolean =>
    absoluteFilePath.endsWith('.json') &&
    (absoluteFilePath.startsWith(dictionariesDir) ||
      absoluteFilePath.startsWith(dynamicDictionariesDir) ||
      absoluteFilePath.startsWith(fetchDictionariesDir));

  const isDynamicOrFetchDictionaryFile = (absoluteFilePath: string): boolean =>
    absoluteFilePath.startsWith(dynamicDictionariesDir) ||
    absoluteFilePath.startsWith(fetchDictionariesDir);

  const isPruneEnabled = (
    _config: unknown,
    env: { command: string }
  ): boolean => {
    const isBuildCommand = env.command === 'build';
    const isOptimizeActive =
      (optimize === undefined && isBuildCommand) || optimize === true;

    if (!isBuildCommand) return false;
    if (!isOptimizeActive) return false;
    if (!purge) return false;

    return true;
  };

  const prunePlugin: Plugin = {
    name: 'vite-intlayer-dictionary-prune',
    // 'pre' so we receive raw JSON before Vite's built-in JSON → ESM conversion
    enforce: 'pre',
    apply: isPruneEnabled,

    // A function, not an arrow: settling a compiler dictionary uses `this.load`.
    async transform(rawJsonCode, moduleId) {
      const absoluteFilePath = normalizePath(moduleId.split('?', 1)[0] ?? '');

      if (!absoluteFilePath || !isDictionaryJsonFile(absoluteFilePath))
        return null;

      // Parse JSON
      let parsedDictionary: CompiledDictionaryJson;
      try {
        parsedDictionary = JSON.parse(rawJsonCode) as CompiledDictionaryJson;
      } catch {
        // Malformed JSON – leave it for Vite to report the error
        return null;
      }

      const { key: dictionaryKey } = parsedDictionary;

      if (!dictionaryKey) {
        logger(
          [
            `Dictionary file`,
            formatPath(absoluteFilePath),
            `is missing a "key" field. Skipping prune for this file.`,
          ],
          { level: 'warn' }
        );
        return null;
      }

      // Compiler dictionaries: wait until every owner's compiled code is read
      await settleCompilerDictionaryUsage(this, pruneContext, dictionaryKey);

      // Skip keys already marked as edge cases─
      if (pruneContext.dictionariesWithEdgeCases.has(dictionaryKey)) {
        return null;
      }

      // No usage entry in the map─
      if (!pruneContext.dictionaryKeyToFieldUsageMap.has(dictionaryKey)) {
        if (pruneContext.hasUnparsableSourceFiles) {
          // At least one source file failed to parse; the unparsable file might
          // reference this key, so we cannot safely prune it.
          pruneContext.dictionariesWithEdgeCases.add(dictionaryKey);
          logger(
            [
              `Skipping prune for dictionary`,
              colorizeKey(dictionaryKey),
              `: analysis is incomplete due to earlier source-file parse failures.`,
            ],
            { level: 'warn' }
          );
          return null;
        }

        // Analysis was complete but this key was never referenced in any source
        // file – the dictionary is either unused or loaded dynamically by key.
        // Leave the content unchanged (the minify plugin will compact it).
        return null;
      }

      const purgeResult = purgeCompiledDictionary(
        parsedDictionary,
        isDynamicOrFetchDictionaryFile(absoluteFilePath) ? 'dynamic' : 'static',
        pruneContext
      );

      if (purgeResult.status === 'kept') return null;

      if (purgeResult.status === 'unrecognised') {
        logger(
          [
            `Unrecognised content structure in dictionary`,
            colorizeKey(dictionaryKey),
            `(file:`,
            `${formatPath(absoluteFilePath)}).`,
            `Skipping prune for this dictionary.`,
          ],
          { level: 'warn' }
        );
        return null;
      }

      const { dictionary: prunedDictionary, removedFieldNames } = purgeResult;

      if (removedFieldNames.length > 0) {
        prunedFieldsCountPerDictionary.set(
          dictionaryKey,
          removedFieldNames.length
        );

        if (!loggedPrunedDictionaryKeys.has(dictionaryKey)) {
          loggedPrunedDictionaryKeys.add(dictionaryKey);
          logger(
            [
              `Pruned`,
              colorizeNumber(removedFieldNames.length),
              `unused field${removedFieldNames.length === 1 ? '' : 's'} from`,
              `${colorizeKey(dictionaryKey)}:`,
              removedFieldNames
                .map((fieldName) => colorize(fieldName, ANSIColors.GREY_LIGHT))
                .join(', '),
            ],
            { isVerbose: true }
          );
        }
      }

      return { code: JSON.stringify(prunedDictionary), map: null };
    },

    /**
     * Log a summary of all fields removed during this build.
     */
    buildEnd: () => {
      runOnce(
        join(cacheDir, 'intlayer-prune-summary.lock'),
        () => {
          const totalPrunedFieldsCount = [
            ...prunedFieldsCountPerDictionary.values(),
          ].reduce((a, b) => a + b, 0);
          const totalPrunedDictionariesCount =
            prunedFieldsCountPerDictionary.size;

          if (totalPrunedFieldsCount > 0) {
            logger([
              `Pruned`,
              colorizeNumber(totalPrunedFieldsCount),
              `unused field${totalPrunedFieldsCount === 1 ? '' : 's'} across`,
              colorizeNumber(totalPrunedDictionariesCount),
              `dictionar${totalPrunedDictionariesCount === 1 ? 'y' : 'ies'}.`,
            ]);
          }
        },
        { cacheTimeoutMs: 1000 * 5 }
      );
    },
  };

  return [prunePlugin];
};
