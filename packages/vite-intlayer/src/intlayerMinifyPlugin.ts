import { join } from 'node:path';
import { type PruneContext, renameCompiledDictionary } from '@intlayer/babel';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import { formatPath, runOnce } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin, PluginOption } from 'vite';
import { settleCompilerDictionaryUsage } from './intlayerCompiledUsagePlugin';

// Plugin

/**
 * Returns the Vite plugin that minifies compiled dictionary JSON files by
 * removing all unnecessary whitespace and optionally renaming content field
 * names to short alphabetic aliases (a, b, c, …).
 *
 * Targets:
 *   - `<dictionariesDir>/**\/*.json`          – static all-locale dictionaries
 *   - `<dynamicDictionariesDir>/**\/*.json`   – per-locale dynamic dictionaries
 *   - `<fetchDictionariesDir>/**\/*.json`     – per-locale fetch dictionaries
 *
 * The plugin is deliberately independent of the prune plugin: it can run
 * on its own when only `build.minify` is enabled.  When both `purge` and
 * `minify` are active, the prune plugin runs first (it uses `enforce: 'pre'`
 * and is registered before this one); this plugin then receives the already-
 * pruned JSON, renames its field keys, and compacts it.
 *
 * Files listed in `pruneContext.dictionariesWithEdgeCases` are skipped:
 * those dictionaries encountered a structural issue during the prune phase
 * and should be left completely untouched to avoid shipping broken data.
 *
 * Field renaming (property mangling) is applied only for dictionaries that
 * have a known, finite field usage set in `pruneContext.dictionaryKeyToFieldRenameMap`,
 * and only while the visual editor and live content are disabled: renaming
 * rewrites the content keys the interpreter walks, so the `keyPath` reported to
 * the editor would no longer resolve against the unmerged dictionaries, and
 * `intlayer live` serves the original names. The whitespace compaction
 * and the top-level metadata strip are keyPath-neutral and always run.
 * The corresponding rename is also applied to source-file property accesses by
 * the babel rename pass inside `intlayerOptimize`.  Internal intlayer fields
 * such as `nodeType` are never renamed.
 *
 * @param intlayerConfig - Resolved intlayer configuration.
 * @param pruneContext   - Optional shared state from the prune plugin.  When
 *                         provided, dictionaries flagged as edge-cases are
 *                         skipped and field renames are applied.  Pass `null`
 *                         if the prune plugin is not active.
 */
export const intlayerMinify = (
  intlayerConfig: IntlayerConfig,
  pruneContext: PruneContext | null
): PluginOption[] => {
  const logger = getAppLogger(intlayerConfig);

  const { optimize, minify } = intlayerConfig.build;

  // Field renaming rewrites the content keys the interpreter walks, so the
  // `keyPath` emitted by `ContentSelector` would no longer resolve against the
  // unmerged dictionaries the editor edits, and live content is served with the
  // original names. Whitespace compaction and the top-level metadata strip are
  // keyPath-neutral and stay active.
  const isEditorEnabled = intlayerConfig.editor.enabled;
  const isFieldRenameEnabled =
    !isEditorEnabled && !intlayerConfig.liveContent.enabled;

  const { cacheDir } = intlayerConfig.system;
  // Vite module ids use forward slashes, the configured dirs native separators
  const dictionariesDir = normalizePath(intlayerConfig.system.dictionariesDir);
  const dynamicDictionariesDir = normalizePath(
    intlayerConfig.system.dynamicDictionariesDir
  );

  // Fetch-mode dictionaries are served from a remote API at runtime using their
  // original field names.  Minifying them (renaming fields) would create a
  // mismatch between the server response and the renamed client-side accesses.
  const isDictionaryJsonFile = (absoluteFilePath: string): boolean =>
    absoluteFilePath.endsWith('.json') &&
    (absoluteFilePath.startsWith(dictionariesDir) ||
      absoluteFilePath.startsWith(dynamicDictionariesDir));

  const isMinifyEnabled = (
    _config: unknown,
    env: { command: string }
  ): boolean => {
    const isBuildCommand = env.command === 'build';
    const isOptimizeActive =
      (optimize === undefined && isBuildCommand) || optimize === true;

    if (!isOptimizeActive) return false;
    if (!minify) return false;
    if (!isBuildCommand) return false;

    if (!isFieldRenameEnabled) {
      runOnce(
        join(cacheDir, 'intlayer-minify-editor-warning.lock'),
        () =>
          logger([
            'Dictionary field renaming is',
            colorize('disabled', ANSIColors.GREY_DARK),
            'because',
            colorize(
              isEditorEnabled ? 'editor.enabled' : 'liveContent.enabled',
              ANSIColors.BLUE
            ),
            'is',
            colorize('true', ANSIColors.GREY_DARK),
            colorize(
              isEditorEnabled
                ? '— the editor needs complete keys'
                : '— live content keeps its field names',
              ANSIColors.GREY
            ),
          ]),
        { cacheTimeoutMs: 1000 * 10 }
      );
    }

    return true;
  };

  const minifyPlugin: Plugin = {
    name: 'vite-intlayer-dictionary-minify',
    // 'pre' so we receive raw JSON before Vite's built-in JSON → ESM
    // conversion.  Declaration order in the plugin array ensures this runs
    // after the prune plugin (which is also 'pre' but registered earlier).
    enforce: 'pre',
    apply: isMinifyEnabled,

    // A function, not an arrow: settling a compiler dictionary uses `this.load`.
    async transform(rawJsonCode, moduleId) {
      const absoluteFilePath = normalizePath(moduleId.split('?', 1)[0] ?? '');

      if (!absoluteFilePath || !isDictionaryJsonFile(absoluteFilePath))
        return null;

      // Parse JSON
      let parsedDict: Record<string, unknown>;
      try {
        parsedDict = JSON.parse(rawJsonCode) as Record<string, unknown>;
      } catch (parseError) {
        logger(
          [
            `Could not parse`,
            formatPath(absoluteFilePath),
            `as JSON. Skipping minification for this file.`,
            parseError instanceof Error
              ? `(${parseError.message})`
              : String(parseError),
          ],
          { level: 'warn' }
        );
        return null;
      }

      const dictionaryKey =
        typeof parsedDict.key === 'string' ? parsedDict.key : undefined;

      // Compiler dictionaries: the rename map exists once every owner is read
      if (pruneContext && dictionaryKey) {
        await settleCompilerDictionaryUsage(this, pruneContext, dictionaryKey);
      }

      // Skip edge-case dictionaries
      if (
        pruneContext &&
        dictionaryKey &&
        pruneContext.dictionariesWithEdgeCases.has(dictionaryKey)
      ) {
        return null; // structural issue flagged during prune – leave untouched
      }

      const fieldRenameMap =
        isFieldRenameEnabled && pruneContext && dictionaryKey
          ? pruneContext.dictionaryKeyToFieldRenameMap.get(dictionaryKey)
          : undefined;

      if (fieldRenameMap && fieldRenameMap.size > 0) {
        parsedDict = renameCompiledDictionary(parsedDict, fieldRenameMap);
      }

      const { key, qualifierTypes, content, metadata, revision } = parsedDict;

      // Strip the other top-level fields. The coordinates of a qualified entry
      // (collection item, variant) live in its composite id.
      return {
        code: JSON.stringify({
          key,
          ...(Array.isArray(qualifierTypes) && { qualifierTypes }),
          content,
          // Kept for `{ metadataOnly: true }` reads.
          ...(metadata !== undefined && { metadata }),
          // Written under `liveContent.enabled` only: compared with the live
          // revision so that only the dictionaries changed since the build load
          ...(typeof revision === 'string' && { revision }),
        }),
        map: null,
      };
    },
  };

  return [minifyPlugin];
};
