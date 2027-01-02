import { editor } from '@intlayer/config/built';
import {
  createInsertionPlugin,
  createPluginsGetter,
  type DeepTransformContent as DeepTransformContentCore,
  fallbackPlugin,
  type IInterpreterPluginState as IInterpreterPluginStateCore,
  type InsertValues,
  type MergedTextFields,
  type NodeProps,
  type Plugins,
  splitInsertionTemplate,
} from '@intlayer/core/interpreter';
import { getMarkdownNodeMetadata } from '@intlayer/core/markdown';
import type { HTMLContent, MarkdownContent } from '@intlayer/core/transpiler';
import { defineLazyProperty } from '@intlayer/core/utils';
import type { KeyPath } from '@intlayer/types/keyPath';
import type {
  DeclaredLocales,
  LocalesValues,
  ResolvedEditor,
} from '@intlayer/types/module_augmentation';
import type { NodeAttributeKeys, NodeKey } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  type Component,
  defineAsyncComponent,
  Fragment,
  h,
  markRaw,
  type VNode,
  type VNodeChild,
} from 'vue';
import { reportExposure } from './analytics/exposureSink';
import { EditedContentSource } from './editor/EditedContentSource';
import { renderHTML } from './html/HTMLRenderer';
import type { HTMLComponents } from './html/types';
import { useMarkdown } from './markdown/installIntlayerMarkdown';
import {
  type IntlayerNode as IntlayerNodeCore,
  renderIntlayerNode,
} from './renderIntlayerNode';

// Vue async component for the editor selector — only loaded when editor is enabled.
// Guarded by INTLAYER_EDITOR_ENABLED so bundlers can eliminate the dynamic import() entirely
// when the editor is disabled at build time.
const LazyContentSelector = (
  process.env.INTLAYER_EDITOR_ENABLED === 'false'
    ? null
    : defineAsyncComponent(
        () =>
          import('./editor/ContentSelector.vue') as Promise<{
            default: Component;
          }>
      )
)!;

/** ---------------------------------------------
 * INTLAYER NODE PLUGIN
 * --------------------------------------------- */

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

export type IntlayerNode<T, P = {}> = IntlayerNodeCore<T> & P;

/** Intlayer node plugin. Wraps every text leaf in an `IntlayerNode`. */
export const intlayerNodePlugins: Plugins = {
  id: 'intlayer-node-plugin',
  canHandle: (node) =>
    typeof node === 'bigint' ||
    typeof node === 'string' ||
    typeof node === 'number',
  transform: (_node, props) => {
    const { children, dictionaryKey, keyPath } = props;

    // Node-level analytics: record which content is resolved for display.
    // No-op (and dead-code-eliminated) when analytics is disabled.
    if (process.env.INTLAYER_ANALYTICS_ENABLED !== 'false') {
      reportExposure({
        dictionaryKey,
        keyPath,
        locale: props.locale,
        nodeType: 'text',
      });
    }

    const render = (children: any) =>
      renderIntlayerNode({
        value: children,
        children:
          process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor.enabled
            ? () =>
                h(
                  // EditorSelectorRenderer, // Maximum stack size exceeded
                  LazyContentSelector,
                  { dictionaryKey, keyPath },
                  {
                    default: () =>
                      typeof children === 'function' ? children() : children,
                  }
                )
            : children,
      });

    const element = render(children) as any;

    if (typeof children !== 'function') {
      return element;
    }

    const fn = (...args: any[]) => {
      const result = children(...args);
      return render(result);
    };

    // Copy properties from element to fn
    Object.setPrototypeOf(fn, Object.getPrototypeOf(element));
    for (const key of Object.getOwnPropertyNames(element)) {
      const desc = Object.getOwnPropertyDescriptor(element, key);
      if (desc) Object.defineProperty(fn, key, desc);
    }
    // and symbols
    for (const sym of Object.getOwnPropertySymbols(element)) {
      const desc = Object.getOwnPropertyDescriptor(element, sym);
      if (desc) Object.defineProperty(fn, sym, desc);
    }

    return markRaw(fn);
  },
};

/** ---------------------------------------------
 * INSERTION PLUGIN
 * --------------------------------------------- */

export type InsertionCond<T, _S, L extends LocalesValues> = T extends Record<
  NodeKey<typeof NodeTypes.INSERTION>,
  infer I
> &
  Record<NodeAttributeKeys['fields'], infer Fields extends readonly string[]>
  ? <V extends { [K in Fields[number]]: VNode | string | number }>(
      values: V
    ) => I extends string
      ? V[keyof V] extends string | number
        ? IntlayerNode<string>
        : IntlayerNode<VNode | VNode[]>
      : DeepTransformContent<I, L>
  : never;

/**
 * Joins the values to the template, as a fragment when one is a VNode
 */
const joinInsertion: InsertValues = (template, values) => {
  const { isSimple, parts } = splitInsertionTemplate<VNodeChild>(
    template,
    values
  );

  return isSimple ? parts : h(Fragment, null, parts as VNodeChild[]);
};

/**
 * Wraps the whole sentence in the editor selector. The fragment is rebuilt on
 * every render: Vue replaces the children it mounts in their own array.
 */
const renderInsertion = (
  fragment: VNode,
  { dictionaryKey, keyPath }: NodeProps
): VNode =>
  process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor.enabled
    ? h(
        LazyContentSelector,
        { dictionaryKey, keyPath },
        {
          default: () =>
            h(Fragment, null, [...(fragment.children as VNodeChild[])]),
        }
      )
    : fragment;

/** Insertion plugin for Vue. Handles component/node insertion. */
export const insertionPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_INSERTION === 'false'
    ? fallbackPlugin
    : /* @__PURE__ */ createInsertionPlugin(joinInsertion, renderInsertion);

/**
 * MARKDOWN PLUGIN
 */

export type MarkdownStringCond<T> = T extends string
  ? IntlayerNode<
      string,
      {
        metadata: DeepTransformContent<string>;
        use: (components?: HTMLComponents<'permissive', {}>) => VNode | VNode[];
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
          const {
            plugins, // Removed to avoid next error - Functions cannot be passed directly to Client Components
            ...rest
          } = props;

          const metadataPlugins: Plugins = {
            id: 'markdown-metadata-plugin',
            canHandle: (metadataNode) =>
              typeof metadataNode === 'string' ||
              typeof metadataNode === 'number' ||
              typeof metadataNode === 'boolean' ||
              !metadataNode,
            // Renders its own value, not the markdown it comes from
            transform: (metadataNode, props) =>
              renderIntlayerNode({
                ...props,
                value: metadataNode,
                children: metadataNode,
              }),
          };

          // The front matter is parsed on the first read of `.metadata`:
          // most markdown is only rendered
          let metadataNodes: unknown;
          const getMetadataNodes = () =>
            (metadataNodes ??= deepTransformNode(
              getMarkdownNodeMetadata(node) ?? {},
              {
                plugins: [metadataPlugins],
                dictionaryKey: rest.dictionaryKey,
                keyPath: [],
              }
            ));

          const render = (components?: any) =>
            defineLazyProperty(
              renderIntlayerNode({
                ...props,
                value: node,
                children: () => {
                  const { renderMarkdown, components: contextComponents } =
                    useMarkdown();

                  const renderContent = (source: string) =>
                    renderMarkdown(source, undefined, {
                      ...(contextComponents ?? {}),
                      ...(components ?? {}),
                    }) as VNodeChild;

                  if (
                    process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                    editor.enabled
                  ) {
                    return h(
                      LazyContentSelector,
                      {
                        dictionaryKey: rest.dictionaryKey,
                        keyPath: rest.keyPath,
                      },
                      {
                        // Live preview of the source edited in the visual editor
                        default: () =>
                          h(
                            EditedContentSource,
                            {
                              dictionaryKey: rest.dictionaryKey,
                              keyPath: rest.keyPath,
                            },
                            {
                              default: ({
                                editedSource,
                              }: {
                                editedSource?: string;
                              }) => renderContent(editedSource ?? node),
                            }
                          ),
                      }
                    );
                  }

                  return renderContent(node);
                },
                additionalProps: {
                  use: (components?: any) => render(components),
                },
              }),
              'metadata',
              getMetadataNodes
            );

          return render();
        },
      };

export type MarkdownCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.MARKDOWN>,
  infer M
> & { [Key in NodeAttributeKeys['metadata']]?: infer U } & {
  [Key in NodeAttributeKeys['tags']]?: infer U;
}
  ? {
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<M>;
      metadata: DeepTransformContent<U>;
      /** Markdown source. */
      value: string;
    }
  : never;

export const markdownPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? fallbackPlugin
    : {
        id: 'markdown-plugin',
        canHandle: (node) => NodeTypes.isNodeOfType(node, NodeTypes.MARKDOWN),
        transform: (node: MarkdownContent, props, deepTransformNode) => {
          const newKeyPath: KeyPath[] = [
            ...props.keyPath,
            {
              type: NodeTypes.MARKDOWN,
            },
          ];

          const children = NodeTypes.getNodeContent(node, NodeTypes.MARKDOWN);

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

export type HTMLPluginCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.HTML>,
  infer I
> & { [Key in NodeAttributeKeys['tags']]?: infer U }
  ? {
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<I>;
      /** HTML source. */
      value: string;
    }
  : never;

/** HTML plugin. Replaces node with a function that takes components => VNode. */
export const htmlPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? fallbackPlugin
    : {
        id: 'html-plugin',
        canHandle: (node) => NodeTypes.isNodeOfType(node, NodeTypes.HTML),
        transform: (node: HTMLContent<string>, props) => {
          const html = NodeTypes.getNodeContent(node, NodeTypes.HTML);

          // Type-safe render function that accepts properly typed components
          const render = (userComponents: HTMLComponents = {}): any => {
            const element = renderHTML(html, { components: userComponents });
            return renderIntlayerNode({
              ...props,
              value: html,
              children:
                process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                editor.enabled
                  ? () =>
                      h(
                        LazyContentSelector,
                        // The components only render the HTML: as props of
                        // the selector they would fall through as attributes
                        {
                          dictionaryKey: props.dictionaryKey,
                          keyPath: props.keyPath,
                        },
                        {
                          // Live preview of the source edited in the visual editor
                          default: () =>
                            h(
                              EditedContentSource,
                              {
                                dictionaryKey: props.dictionaryKey,
                                keyPath: props.keyPath,
                              },
                              {
                                default: ({
                                  editedSource,
                                }: {
                                  editedSource?: string;
                                }) =>
                                  editedSource === undefined
                                    ? element
                                    : renderHTML(editedSource, {
                                        components: userComponents,
                                      }),
                              }
                            ),
                        }
                      )
                  : element,
              additionalProps: {
                use: (components?: any) => render(components),
              },
            });
          };

          return render();
        },
      };

/** ---------------------------------------------
 * PLUGINS RESULT
 * --------------------------------------------- */

export interface IInterpreterPluginVue<T, S, L extends LocalesValues> {
  vueIntlayerNode: IntlayerNodeCond<T>;
  vueInsertion: InsertionCond<T, S, L>;
  vueMarkdown: MarkdownCond<T>;
  vueHtml: HTMLPluginCond<T>;
}

/**
 * Insert this type as param of `DeepTransformContent` to avoid `intlayer` package pollution.
 *
 * Otherwise the the `vue-intlayer` plugins will override the types of `intlayer` functions.
 */
export type IInterpreterPluginState = Omit<
  IInterpreterPluginStateCore,
  'insertion' // Remove insertion type from core package
> & {
  vueIntlayerNode: true;
  vueInsertion: true;
  vueMarkdown: true;
  vueHtml: true;
};

export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

/**
 * Get the plugins array for Vue content transformation.
 * This function is used by both getIntlayer and getDictionary to ensure consistent plugin configuration.
 */
export const getPlugins = /* @__PURE__ */ createPluginsGetter(
  intlayerNodePlugins,
  [insertionPlugin, markdownPlugin, htmlPlugin]
);
