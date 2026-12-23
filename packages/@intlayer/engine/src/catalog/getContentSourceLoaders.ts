import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  type ResolvedContentRule,
  resolveContentRules,
} from '../contentRules/resolveContentRules';
import { createAdapterPlugin } from './adapterPlugin';
import { hasAdapter } from './getEnginePlugins';
import { listCatalogFiles } from './listCatalogFiles';
import { loadCatalogDictionaries } from './loadCatalogDictionaries';

/** A source of dictionaries other than the content declarations and the CMS. */
export type ContentSourceLoader = {
  /** Name in the logs: the one of the rule, its position otherwise. */
  name: string;
  /**
   * - `rule`: a rule of `content`, local content of the project.
   * - `plugin`: a plugin of `plugins`.
   */
  type: 'rule' | 'plugin';
  load: () => Promise<Dictionary[]>;
};

/** Name of a rule in the logs: its position in `content` without a `name`. */
const getSourceName = ({ rule, index, plugin }: ResolvedContentRule): string =>
  plugin?.name ?? rule.name ?? `content source ${index + 1}`;

/**
 * Loaders of the sources of a project, in the order they are declared: the
 * message files and adapters of the content rules, then the plugins.
 */
export const getContentSourceLoaders = async (
  configuration: IntlayerConfig
): Promise<ContentSourceLoader[]> => {
  const [rules, catalogFiles, plugins] = await Promise.all([
    resolveContentRules(configuration),
    listCatalogFiles(configuration),
    Promise.all(configuration.plugins ?? []),
  ]);
  const loaders: ContentSourceLoader[] = [];

  for (const rule of rules) {
    const type = rule.plugin ? 'plugin' : 'rule';

    const name = getSourceName(rule);

    if (hasAdapter(rule)) {
      const adapterPlugin = createAdapterPlugin(rule);

      loaders.push({
        name,
        type,
        load: async () =>
          ((await adapterPlugin.loadDictionaries?.({ configuration })) ??
            []) as Dictionary[],
      });
      continue;
    }

    // The message files of its `content` and those of its `fill`
    const files = catalogFiles.filter((file) => file.rule === rule);

    if (files.length === 0) continue;

    loaders.push({
      name,
      type,
      load: () => loadCatalogDictionaries(configuration, files),
    });
  }

  for (const plugin of plugins) {
    // A plugin standing for a rule is read through this rule
    if (plugin.contentRule || !plugin.loadDictionaries) continue;

    loaders.push({
      name: plugin.name,
      type: 'plugin',
      load: async () =>
        ((await plugin.loadDictionaries?.({ configuration })) ??
          []) as Dictionary[],
    });
  }

  return loaders;
};
