import { internationalization } from '@intlayer/config/built';
import {
  type DeepTransformContent as DeepTransformContentCore,
  fallbackPlugin,
  getBasePlugins,
  type IInterpreterPluginState as IInterpreterPluginStateCore,
  type Plugins,
} from '@intlayer/core/interpreter';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type HTMLPluginCond,
  htmlPlugin,
  type MarkdownCond,
  markdownPlugin,
} from 'vanilla-intlayer';

export type {
  MarkdownCond,
  MarkdownMetadataFields,
  MarkdownMetadataValue,
} from 'vanilla-intlayer';

/**
 * Types of the `md()` and `html()` nodes read with this package. Declared
 * under keys of their own, so a project that also loads the augmentation of
 * `vanilla-intlayer` gets no conflicting declaration.
 */
export interface IInterpreterPluginRemix<T> {
  remixMarkdown: MarkdownCond<T>;
  remixHtml: HTMLPluginCond<T>;
}

declare module '@intlayer/core/interpreter' {
  interface IInterpreterPlugin<
    T,
    S,
    L extends LocalesValues,
  > extends IInterpreterPluginRemix<T> {}
}

/**
 * Plugins applied by the hooks of this package.
 *
 * The base interpreter leaves `md()` and `html()` nodes untouched, so they are
 * handed to the string renderers of `vanilla-intlayer`: the node exposes the
 * rendered HTML as `.value` (also `toHTML()`), `.use(components)` to override
 * tags, and the front matter of a Markdown node as `.metadata`. Plain strings
 * stay primitives: a `remix/component` child must be a string, not a wrapper.
 */
export type IInterpreterPluginState = IInterpreterPluginStateCore & {
  remixMarkdown: true;
  remixHtml: true;
};

export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

const pluginsCache = new Map<string, Plugins[]>();

/**
 * Returns the plugin array for a locale, memoized so the interpreter's
 * transform cache can key on its identity.
 */
export const getPlugins = (
  locale?: LocalesValues,
  fallback = true
): Plugins[] => {
  const cacheKey = `${locale ?? internationalization.defaultLocale}_${fallback}`;

  const cached = pluginsCache.get(cacheKey);
  if (cached) return cached;

  const plugins = [
    ...getBasePlugins(locale, fallback),
    markdownPlugin,
    htmlPlugin,
  ].filter(
    // Plugins disabled at build time never match: skip them on every node
    (plugin) => plugin !== fallbackPlugin
  );

  pluginsCache.set(cacheKey, plugins);

  return plugins;
};
