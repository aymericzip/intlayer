import { join } from 'node:path';
import type { NestedRenameMap, PruneContext } from '@intlayer/babel';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import { formatPath, runOnce } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Plugin, PluginOption } from 'vite';
import { settleCompilerDictionaryUsage } from './intlayerCompiledUsagePlugin';

// Field-rename helper

/**
 * Recursively renames user-defined keys in a compiled intlayer content value
 * using the provided `NestedRenameMap`.
 *
 * Traversal rules (mirrors `buildNestedRenameMapFromContent`):
 *  - Arrays → each element is recursed into with the same rename map.
 *    This mirrors the array pass-through in the source-code rename walk,
 *    where numeric indices (e.g. [0]) are transparent.
 *  - Object with `nodeType: 'translation'` → intlayer translation node.
 *    Keys at this level (`nodeType`, `translation`) are NOT renamed.
 *    Recurse into each per-locale value with the same rename map.
 *  - Object without `nodeType` → user-defined record.
 *    Rename its keys using the current rename map level, then recurse into
 *    each value with that entry's `children` map.
 *  - Primitives → returned as-is.
 */
const renameContentRecursively = (
  value: unknown,
  renameMap: NestedRenameMap
): unknown => {
  // Arrays: each element is renamed with the same map (indices are transparent).
  if (Array.isArray(value)) {
    return (value as unknown[]).map((element) =>
      renameContentRecursively(element, renameMap)
    );
  }

  if (!value || typeof value !== 'object') return value;

  const record = value as Record<string, unknown>;

  // Translation node: recurse into each locale with the same rename map
  if (
    typeof record.nodeType === 'string' &&
    record.translation &&
    typeof record.translation === 'object' &&
    !Array.isArray(record.translation)
  ) {
    const renamedTranslation: Record<string, unknown> = {};
    for (const [locale, localeValue] of Object.entries(
      record.translation as Record<string, unknown>
    )) {
      renamedTranslation[locale] = renameContentRecursively(
        localeValue,
        renameMap
      );
    }
    return { ...record, translation: renamedTranslation };
  }

  // User-defined record: rename keys and recurse into values
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(record)) {
    const renameEntry = renameMap.get(key);
    if (renameEntry) {
      result[renameEntry.shortName] = renameContentRecursively(
        val,
        renameEntry.children
      );
    } else {
      result[key] = val; // key not in map – keep as-is (e.g. already-pruned)
    }
  }
  return result;
};

/**
 * Applies the nested field rename map to a parsed dictionary object and
 * returns the renamed copy.  The top-level dict keys (`key`, `locale`, etc.)
 * are never touched; only keys inside `content` are renamed.
 */
const applyFieldRenameToDict = (
  dict: Record<string, unknown>,
  renameMap: NestedRenameMap
): Record<string, unknown> => {
  const content = dict.content;
  if (!content || typeof content !== 'object' || Array.isArray(content))
    return dict;

  return {
    ...dict,
    content: renameContentRecursively(content, renameMap),
  };
};

/** Whether a value is a plain (non-array) object record. */
const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Discriminates a compiled qualified dictionary group (collections, variants)
 * from a plain dictionary. Mirrors `isQualifiedDictionaryGroup` from
 * `@intlayer/core` but is inlined here to avoid a runtime dependency on core
 * inside the build plugin.
 */
const isQualifiedDictionaryGroup = (
  dict: Record<string, unknown>
): dict is Record<string, unknown> & {
  qualifierTypes: unknown;
  content: Record<string, unknown>;
} =>
  'qualifierTypes' in dict &&
  Array.isArray(dict.qualifierTypes) &&
  'content' in dict &&
  typeof dict.content === 'object' &&
  dict.content !== null;

/**
 * Applies the field-rename map to a single qualified-group content node (the
 * value stored under a composite id). Coordinates are not stored on the node —
 * they live in the key — so only the node's content fields are renamed.
 */
const minifyGroupEntryNode = (
  node: unknown,
  fieldRenameMap: NestedRenameMap | undefined
): unknown =>
  fieldRenameMap &&
  fieldRenameMap.size > 0 &&
  node &&
  typeof node === 'object' &&
  !Array.isArray(node)
    ? renameContentRecursively(node, fieldRenameMap)
    : node;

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
 * and only while the visual editor is disabled: renaming rewrites the content
 * keys the interpreter walks, so the `keyPath` reported to the editor would no
 * longer resolve against the unmerged dictionaries. The whitespace compaction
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
  // unmerged dictionaries the editor edits. Whitespace compaction and the
  // top-level metadata strip are keyPath-neutral and stay active.
  const isFieldRenameEnabled = !intlayerConfig.editor.enabled;

  const { baseDir } = intlayerConfig.system;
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
        join(
          baseDir,
          '.intlayer',
          'cache',
          'intlayer-minify-editor-warning.lock'
        ),
        () =>
          logger([
            'Dictionary field renaming is',
            colorize('disabled', ANSIColors.GREY_DARK),
            'because',
            colorize('editor.enabled', ANSIColors.BLUE),
            'is',
            colorize('true', ANSIColors.GREY_DARK),
            colorize('— the editor needs complete keys', ANSIColors.GREY),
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

      // Qualified groups (collections / variants) carry their payload as a
      // `content` map keyed by composite id + `qualifierTypes`. Preserve
      // `qualifierTypes` and the per-entry nodes (the coordinates live in the
      // keys); only the field-rename pass is applied to each node.
      if (isQualifiedDictionaryGroup(parsedDict)) {
        const minifiedContent: Record<string, unknown> = {};
        for (const [entryId, node] of Object.entries(parsedDict.content)) {
          minifiedContent[entryId] = minifyGroupEntryNode(node, fieldRenameMap);
        }

        // Entry metadata is read through the same (renamed) call sites as the
        // content, so it is renamed with the same map.
        const groupMetadata = isPlainRecord(parsedDict.metadata)
          ? Object.fromEntries(
              Object.entries(parsedDict.metadata).map(([entryId, node]) => [
                entryId,
                minifyGroupEntryNode(node, fieldRenameMap),
              ])
            )
          : undefined;

        return {
          code: JSON.stringify({
            key: parsedDict.key,
            qualifierTypes: parsedDict.qualifierTypes,
            content: minifiedContent,
            ...(groupMetadata && { metadata: groupMetadata }),
          }),
          map: null,
        };
      }

      // Apply field rename (property mangling)
      if (fieldRenameMap && fieldRenameMap.size > 0) {
        parsedDict = applyFieldRenameToDict(parsedDict, fieldRenameMap);
      }

      // Strip top-level metadata – ship only key + content. The variant
      // identity of a qualified chunk is encoded in its composite id (the chunk
      // path), so no extra per-chunk side-data is needed for selector matching.
      const metadata =
        parsedDict.metadata === undefined
          ? undefined
          : fieldRenameMap && fieldRenameMap.size > 0
            ? renameContentRecursively(parsedDict.metadata, fieldRenameMap)
            : parsedDict.metadata;

      return {
        code: JSON.stringify({
          key: parsedDict.key,
          content: parsedDict.content,
          // Kept for `{ metadataOnly: true }` reads.
          ...(metadata !== undefined && { metadata }),
          // Written under `liveContent.enabled` only: compared with the live
          // revision so that only the dictionaries changed since the build load
          ...(typeof parsedDict.revision === 'string' && {
            revision: parsedDict.revision,
          }),
        }),
        map: null,
      };
    },
  };

  return [minifyPlugin];
};
