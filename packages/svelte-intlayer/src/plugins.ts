import { editor, internationalization } from '@intlayer/config/built';
import {
  conditionPlugin,
  type DeepTransformContent as DeepTransformContentCore,
  enumerationPlugin,
  fallbackPlugin,
  filePlugin,
  genderPlugin,
  type IInterpreterPluginState as IInterpreterPluginStateCore,
  isInterpolableWrapperNode,
  type MergedTextFields,
  nestedPlugin,
  type Plugins,
  pluralPlugin,
  resolveInsertedSelector,
  resolveInterpreterLocale,
  selectPlugin,
  transformInterpolableNode,
  translationPlugin,
} from '@intlayer/core/interpreter';
import {
  getMarkdownMetadata,
  type HTMLContent,
  type InsertionContent,
  type MarkdownContent,
} from '@intlayer/core/transpiler';
import { defineLazyProperty } from '@intlayer/core/utils';
import type { KeyPath } from '@intlayer/types/keyPath';
import type {
  DeclaredLocales,
  LocalesValues,
  ResolvedEditor,
} from '@intlayer/types/module_augmentation';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { reportExposure } from './analytics/exposureSink';
import { default as ContentSelector } from './editor/ContentSelector.svelte';
// Static imports: a lazily loaded renderer would be rendered on the server but
// not yet on the client, so hydration would fail
import HTMLWithSelector from './html/HTMLWithSelector.svelte';
import { HTMLRenderer } from './html/index';
import type { HTMLComponents } from './html/types';
import { compileMarkdown } from './markdown/compiler';
import MarkdownMetadataRenderer from './markdown/MarkdownMetadataRenderer.svelte';
import MarkdownMetadataWithSelector from './markdown/MarkdownMetadataWithSelector.svelte';
import MarkdownRenderer from './markdown/MarkdownRenderer.svelte';
import MarkdownWithSelector from './markdown/MarkdownWithSelector.svelte';
import { type IntlayerNode, renderIntlayerNode } from './renderIntlayerNode';

/**
 * Picks the Svelte component that renders a markdown node. The renderers are
 * static imports, like the HTML ones: a lazily loaded renderer is not there
 * yet on the server render nor on the hydrating client, so the pre-rendered
 * page would lose the content. When markdown nodes are disabled at build time,
 * the plugin is replaced and the imports are tree-shaken.
 *
 * @param pickMetadataRenderer - Selects the metadata renderer instead of the
 * content renderer.
 */
const resolveMarkdownRenderer = (pickMetadataRenderer: boolean = false) => {
  const useEditorSelector =
    process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor.enabled;

  if (pickMetadataRenderer) {
    return useEditorSelector
      ? MarkdownMetadataWithSelector
      : MarkdownMetadataRenderer;
  }

  return useEditorSelector ? MarkdownWithSelector : MarkdownRenderer;
};

/**
 * Interface for Svelte-specific plugin functionality
 * This interface can be augmented to add more Svelte-specific transformations
 */
export type IInterpreterPluginState = Omit<
  IInterpreterPluginStateCore,
  'insertion' // Remove insertion type from core package
> & {
  svelteIntlayerNode: true;
  svelteInsertion: true;
  svelteMarkdown: true;
  svelteHtml: true;
};

/**
 * Type that represents the deep transformation of content for Svelte
 * This applies Svelte-specific transformations recursively to all content
 */
export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

/** One node per field, holding the values of every locale. */
type IntlayerNodeFields<T> = { [K in keyof T]: IntlayerNode<T[K]> };

/**
 * Text becomes an `IntlayerNode`. With the editor a node is not typed as its
 * value, so the locales merge into one node per field instead of one per locale.
 */
export type IntlayerNodeCond<T> = ResolvedEditor<
  T extends number | string ? IntlayerNode<T> : never,
  [Extract<T, number | string>] extends [never]
    ? IntlayerNodeFields<MergedTextFields<T>>
    : IntlayerNode<Extract<T, number | string>>
>;

/**
 * Basic Intlayer node plugins for content handling
 * These handle the core content transformation logic
 */
export const intlayerNodePlugins: Plugins = {
  id: 'intlayer-node-plugin',
  canHandle: (node) =>
    typeof node === 'bigint' ||
    typeof node === 'string' ||
    typeof node === 'number',
  transform: (node, props) => {
    // Node-level analytics: record which content is resolved for display.
    // No-op (and dead-code-eliminated) when analytics is disabled.
    if (process.env.INTLAYER_ANALYTICS_ENABLED !== 'false') {
      reportExposure({
        dictionaryKey: props.dictionaryKey,
        keyPath: props.keyPath,
        locale: props.locale,
        nodeType: 'text',
      });
    }

    // Props are only forwarded to the editor selector: copying them for every
    // leaf would cost an allocation per rendered string
    if (process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor.enabled) {
      const { children, ...rest } = props;

      return renderIntlayerNode({
        value: children ?? node,
        component: ContentSelector,
        props: rest,
      });
    }

    return renderIntlayerNode({
      value: props.children ?? node,
      component: undefined,
      props: {},
    });
  },
};

/**
 * Svelte-specific node plugins for handling basic content types
 * These plugins handle strings, numbers, and bigints in Svelte applications
 */
export const svelteNodePlugins: Plugins = intlayerNodePlugins;

/** ---------------------------------------------
 * INSERTION PLUGIN
 * --------------------------------------------- */

export type InsertionCond<T, _S, L extends LocalesValues> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.INSERTION]: infer I;
  fields: readonly string[];
}
  ? <V extends { [K in T['fields'][number]]: any }>(
      values: V
    ) => I extends string
      ? V[keyof V] extends string | number
        ? IntlayerNode<string>
        : IntlayerNode<any>
      : DeepTransformContent<I, L>
  : never;

/**
 * Check if a value is a Svelte component or object (not a primitive)
 */
const isSvelteComponent = (value: any): boolean => {
  return (
    value !== null &&
    value !== undefined &&
    typeof value !== 'string' &&
    typeof value !== 'number' &&
    typeof value !== 'boolean'
  );
};

/**
 * Split insertion string and join with Svelte components
 */
const splitAndJoinInsertion = (
  template: string,
  values: Record<string, string | number | any>
): any => {
  // Check if any value is a Svelte component
  const hasComponent = Object.values(values).some(isSvelteComponent);

  if (!hasComponent) {
    // Simple string replacement
    return template.replace(/\{\{\s*(.*?)\s*\}\}/g, (_, key) => {
      const trimmedKey = key.trim();
      return (values[trimmedKey] ?? '').toString();
    });
  }

  // Split the template by placeholders while keeping the structure
  const parts: any[] = [];
  let lastIndex = 0;
  const regex = /\{\{\s*(.*?)\s*\}\}/g;
  let match: RegExpExecArray | null = regex.exec(template);

  while (match !== null) {
    // Add text before the placeholder
    if (match.index > lastIndex) {
      parts.push(template.substring(lastIndex, match.index));
    }

    // Add the replaced value
    const key = match[1]?.trim();
    const value = values[key as keyof typeof values];
    if (value !== undefined && value !== null) {
      parts.push(value);
    }

    lastIndex = match.index + match[0].length;
    match = regex.exec(template);
  }

  // Add remaining text
  if (lastIndex < template.length) {
    parts.push(template.substring(lastIndex));
  }

  // Return array of parts
  return parts;
};

/** Insertion plugin for Svelte. Handles component insertion. */
export const insertionPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_INSERTION === 'false'
    ? fallbackPlugin
    : {
        id: 'insertion-plugin',
        canHandle: (node) =>
          typeof node === 'object' && node?.nodeType === NodeTypes.INSERTION,
        transform: (node: InsertionContent, props, deepTransformNode) => {
          const newKeyPath: KeyPath[] = [
            ...props.keyPath,
            {
              type: NodeTypes.INSERTION,
            },
          ];

          const children = node[NodeTypes.INSERTION];

          /** Insertion string plugin. Replaces string node with a component that render the insertion. */
          const insertionStringPlugin: Plugins = {
            id: 'insertion-string-plugin',
            canHandle: (node) =>
              typeof node === 'string' || isInterpolableWrapperNode(node),
            transform: (node, subProps, deepTransformNode) => {
              // `html()`/`markdown()` nodes carry their `{{ … }}` placeholders
              // inside a raw string. Interpolate into that string, then re-run
              // the transform so the html/markdown renderer applies afterwards.
              if (isInterpolableWrapperNode(node)) {
                return (values: {
                  [K in InsertionContent['fields'][number]]: string | number;
                }) =>
                  transformInterpolableNode(
                    node,
                    values,
                    subProps,
                    props.plugins,
                    deepTransformNode
                  );
              }

              const transformedResult = deepTransformNode(node, {
                ...subProps,
                children: node,
                plugins: (props.plugins ?? ([] as Plugins[])).filter(
                  (plugin) => plugin.id !== 'intlayer-node-plugin'
                ),
              });

              return (values: {
                [K in InsertionContent['fields'][number]]:
                  | string
                  | number
                  | any;
              }) => {
                const result = splitAndJoinInsertion(transformedResult, values);

                return deepTransformNode(result, {
                  ...subProps,
                  plugins: props.plugins,
                  children: result,
                });
              };
            },
          };

          const result = deepTransformNode(children, {
            ...props,
            children,
            keyPath: newKeyPath,
            plugins: [insertionStringPlugin, ...(props.plugins ?? [])],
          });

          return resolveInsertedSelector(children, result);
        },
      };

/**
 * MARKDOWN PLUGIN
 */

export type MarkdownStringCond<T> = T extends string
  ? IntlayerNode<
      string,
      {
        metadata: DeepTransformContent<string>;
        use: (components?: HTMLComponents<'permissive', {}>) => any;
      }
    >
  : never;

/** Markdown string plugin. Replaces string node with a component that render the markdown. */
export const markdownStringPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? fallbackPlugin
    : {
        id: 'markdown-string-plugin',
        canHandle: (node) => typeof node === 'string',
        transform: (node: string, props, deepTransformNode) => {
          const { ...rest } = props;

          const metadataPlugins: Plugins = {
            id: 'markdown-metadata-plugin',
            canHandle: (metadataNode) =>
              typeof metadataNode === 'string' ||
              typeof metadataNode === 'number' ||
              typeof metadataNode === 'boolean' ||
              !metadataNode,
            transform: (metadataNode, props) =>
              renderIntlayerNode({
                value: metadataNode,
                component: resolveMarkdownRenderer(true),
                props: {
                  ...rest,
                  value: node, // The full markdown string
                  metadataKeyPath: props.keyPath,
                },
              }),
          };

          // The front matter is parsed on the first read of `.metadata`:
          // most markdown is only rendered. The parser is a static import: a
          // lazy one read before it loads would memoize empty metadata, and
          // differ between the server and the hydrating client
          let metadataNodes: unknown;
          const getMetadataNodes = () =>
            (metadataNodes ??=
              deepTransformNode(getMarkdownMetadata(node) ?? {}, {
                plugins: [metadataPlugins],
                dictionaryKey: rest.dictionaryKey,
                keyPath: [],
              }) ?? {});

          const render = (components?: any): any =>
            defineLazyProperty(
              renderIntlayerNode({
                value: node,
                component: resolveMarkdownRenderer(),
                // Passed as the renderer's `components` prop, as in React
                props: {
                  ...rest,
                  value: node,
                  components,
                },
                additionalProps: {
                  use: render,
                  toString: () => compileMarkdown(node, { components }),
                },
              }),
              'metadata',
              getMetadataNodes
            );

          return render();
        },
      };

export type MarkdownCond<T, _S, L extends LocalesValues> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.MARKDOWN]: infer _M;
  metadata?: infer U;
  tags?: infer U;
}
  ? {
      use: (components?: HTMLComponents<'permissive', U>) => any;
      metadata: DeepTransformContent<U, L>;
    } & any
  : never;

export const markdownPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? fallbackPlugin
    : {
        id: 'markdown-plugin',
        canHandle: (node) =>
          typeof node === 'object' && node?.nodeType === NodeTypes.MARKDOWN,
        transform: (node: MarkdownContent, props, deepTransformNode) => {
          const newKeyPath: KeyPath[] = [
            ...props.keyPath,
            {
              type: NodeTypes.MARKDOWN,
            },
          ];

          const children = node[NodeTypes.MARKDOWN];

          return deepTransformNode(children, {
            ...props,
            children,
            keyPath: newKeyPath,
            plugins: [markdownStringPlugin, ...(props.plugins ?? [])],
          });
        },
      };

/** ---------------------------------------------
 * HTML PLUGIN
 * --------------------------------------------- */

export type HTMLPluginCond<T> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.HTML]: infer I;
  tags?: infer U;
}
  ? {
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<I>;
    }
  : never;

/** HTML plugin. Replaces node with a function that takes components => HTMLElement[]. */
export const htmlPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? fallbackPlugin
    : {
        id: 'html-plugin',
        canHandle: (node) =>
          typeof node === 'object' && node?.nodeType === NodeTypes.HTML,
        transform: (node: HTMLContent<string>, props) => {
          const htmlString = node[NodeTypes.HTML];
          const _tags = node.tags ?? [];

          // Type-safe render function that accepts properly typed components
          const render = (userComponents: HTMLComponents = {}): any =>
            renderIntlayerNode({
              ...props,
              value: htmlString,
              component:
                process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                editor.enabled
                  ? HTMLWithSelector
                  : HTMLRenderer,
              props: {
                ...props,
                value: htmlString,
                components: userComponents,
              },
              additionalProps: {
                use: (components?: HTMLComponents) => render(components),
              },
            });

          return render();
        },
      };

export interface IInterpreterPluginSvelte<T, S, L extends LocalesValues> {
  svelteIntlayerNode: IntlayerNodeCond<T>;
  svelteInsertion: InsertionCond<T, S, L>;
  svelteMarkdown: MarkdownCond<T, S, L>;
  svelteHtml: HTMLPluginCond<T>;
}

const pluginsCache = new Map<string, Plugins[]>();

/**
 * Get the plugins array for Svelte content transformation.
 * This function is used by both getIntlayer and getDictionary to ensure consistent plugin configuration.
 */
export const getPlugins = (
  locale?: LocalesValues,
  fallback: boolean = true
): Plugins[] => {
  const currentLocale = resolveInterpreterLocale(locale);
  const cacheKey = `${currentLocale}_${fallback}`;

  if (pluginsCache.has(cacheKey)) {
    return pluginsCache.get(cacheKey)!;
  }

  const plugins = [
    // First: most nodes are plain strings, which every other plugin rejects
    intlayerNodePlugins,
    translationPlugin(
      currentLocale,
      fallback ? internationalization.defaultLocale : undefined
    ),
    enumerationPlugin,
    pluralPlugin(currentLocale),
    conditionPlugin,
    nestedPlugin(currentLocale),
    filePlugin,
    genderPlugin,
    selectPlugin,
    svelteNodePlugins,
    insertionPlugin,
    markdownPlugin,
    htmlPlugin,
  ] as Plugins[];

  // Plugins disabled at build time never match: skip them on every node
  const enabledPlugins = plugins.filter((plugin) => plugin !== fallbackPlugin);

  pluginsCache.set(cacheKey, enabledPlugins);

  return enabledPlugins;
};
