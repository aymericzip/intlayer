import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentAdapter } from '@intlayer/types/contentRule';
import type { Plugin } from '@intlayer/types/plugin';
import {
  type ResolvedContentRule,
  resolveContentRules,
} from '../contentRules/resolveContentRules';
import { createAdapterPlugin } from './adapterPlugin';
import { catalogPlugin } from './catalogPlugin';
import { getCatalogPaths } from './listCatalogFiles';

export const hasAdapter = (
  rule: ResolvedContentRule
): rule is ResolvedContentRule & { adapter: ContentAdapter } =>
  rule.adapter !== undefined;

/**
 * Plugins the engine runs: those of the configuration, and those reading the
 * sources of its content rules.
 */
export const getEnginePlugins = async (
  configuration: IntlayerConfig
): Promise<Plugin[]> => {
  const rules = await resolveContentRules(configuration);
  const plugins = await Promise.all(configuration.plugins ?? []);

  return [
    ...(getCatalogPaths(rules).length > 0 ? [catalogPlugin] : []),
    ...rules.filter(hasAdapter).map(createAdapterPlugin),
    // A plugin standing for a rule is read through this rule
    ...plugins.filter(({ contentRule }) => !contentRule),
  ];
};
