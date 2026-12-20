import { createContentRulePlugin } from '@intlayer/engine/syncPluginKit';
import type { DictionaryLocation } from '@intlayer/types/dictionary';
import type { FilePathPattern } from '@intlayer/types/filePathPattern';
import type { Plugin } from '@intlayer/types/plugin';

// Re-exported for backward compatibility: these helpers used to live here.
export {
  extractKeyAndLocaleFromPath,
  parsePO,
  serializePO,
} from '@intlayer/engine/syncPluginKit';

export type SyncPOPluginOptions = {
  /**
   * The source of the plugin.
   * Is a function to build the source from the key and locale.
   *
   * ```ts
   * syncPO({
   *   source: ({ key, locale }) => `./messages/${locale}/${key}.po`
   * })
   * ```
   */
  source: FilePathPattern;

  /**
   * Because Intlayer transforms PO files into Dictionary, we need to identify the plugin in the dictionary.
   * Used to identify the plugin in the dictionary.
   *
   * In the case you have multiple plugins, you can use this to identify the plugin in the dictionary.
   *
   * ```ts
   * // Example usage:
   * const config = {
   *   plugins: [
   *     syncPO({
   *       source: ({ key, locale }) => `./resources/${locale}/${key}.po`,
   *       location: 'plugin-i18next-po',
   *     }),
   *   ]
   * }
   * ```
   */
  location?: DictionaryLocation | (string & {});

  /**
   * The priority of the dictionaries created by the plugin.
   *
   * In the case of conflicts with remote dictionaries, or .content files, the dictionary with the highest priority will override the other dictionaries.
   *
   * Default is 0.
   */
  priority?: number;
};

/**
 * Reads gettext PO files as dictionaries, and writes what the other sources
 * change back to them.
 *
 * @deprecated Use a rule of `content` in the configuration instead:
 * `{ content: '/messages/{{locale}}/{{key}}.po' }`.
 * Removed in v11.
 */
export const syncPO = async (options: SyncPOPluginOptions): Promise<Plugin> =>
  createContentRulePlugin({ ...options, name: 'sync-po', splitKeys: false });
