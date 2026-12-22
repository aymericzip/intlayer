import { internationalization } from '@intlayer/config/built';
import type { ContentNode } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { resolveInterpreterLocale } from '../resolveInterpreterLocale';
import { deepTransformNode } from './deepTransform';
import {
  conditionPlugin,
  type DeepTransformContent,
  enumerationPlugin,
  fallbackPlugin,
  filePlugin,
  genderPlugin,
  type IInterpreterPluginState,
  insertionPlugin,
  type NodeProps,
  nestedPlugin,
  type Plugins,
  pluralPlugin,
  selectPlugin,
  translationPlugin,
} from './plugins';

/**
 * Plugins every renderer applies the same way: all of them but `insertion`,
 * whose values may be framework nodes.
 */
const getSharedPlugins = (
  locale: LocalesValues,
  fallback: boolean
): Plugins[] => [
  translationPlugin(
    locale,
    fallback ? internationalization.defaultLocale : undefined
  ),
  enumerationPlugin,
  pluralPlugin(locale),
  conditionPlugin,
  nestedPlugin(locale),
  filePlugin,
  genderPlugin,
  selectPlugin,
];

/** Plugins disabled at build time never match: skip them on every node. */
const isEnabledPlugin = (plugin: Plugins): boolean => plugin !== fallbackPlugin;

export const getBasePlugins = (
  locale: LocalesValues = internationalization.defaultLocale,
  fallback: boolean = true
): Plugins[] =>
  [...getSharedPlugins(locale, fallback), insertionPlugin].filter(
    isEnabledPlugin
  );

/**
 * Creates the `getPlugins` of a framework package. The array of a locale is
 * memoized: the interpreter keys its transform cache on its identity.
 *
 * @param textPlugin - Renders strings and numbers. Runs first: most nodes are
 * plain strings, which every other plugin rejects.
 * @param rendererPlugins - Plugins rendering the framework own nodes.
 * @returns Resolves the plugins of a locale. A different `cacheVariant` gives
 * another array, which discards the content already transformed.
 */
export const createPluginsGetter = (
  textPlugin: Plugins,
  rendererPlugins: Plugins[]
) => {
  const pluginsCache = new Map<string, Plugins[]>();

  return (
    locale?: LocalesValues,
    fallback: boolean = true,
    cacheVariant: string = ''
  ): Plugins[] => {
    const currentLocale = resolveInterpreterLocale(locale);
    const cacheKey = `${currentLocale}_${fallback}_${cacheVariant}`;
    const cachedPlugins = pluginsCache.get(cacheKey);

    if (cachedPlugins) return cachedPlugins;

    const plugins = [
      textPlugin,
      ...getSharedPlugins(currentLocale, fallback),
      ...rendererPlugins,
    ].filter(isEnabledPlugin);

    pluginsCache.set(cacheKey, plugins);

    return plugins;
  };
};

/**
 * Transforms a node in a single pass, applying each plugin as needed.
 *
 * @param node The node to transform.
 * @param locale The locale to use if your transformers need it (e.g. for translations).
 */
export const getContent = <
  const T extends ContentNode,
  const L extends LocalesValues = DeclaredLocales,
>(
  node: T,
  nodeProps: NodeProps,
  plugins: Plugins[] = []
) =>
  deepTransformNode(node, {
    ...nodeProps,
    plugins,
  }) as DeepTransformContent<T, IInterpreterPluginState, L>;
