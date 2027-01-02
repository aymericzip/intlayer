import { editor } from '@intlayer/config/built';
import {
  createInsertionPlugin,
  createPluginsGetter,
  type DeepTransformContent as DeepTransformContentCore,
  fallbackPlugin,
  type IInterpreterPluginState as IInterpreterPluginStateCore,
  type InsertValues,
  type MergedTextFields,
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
  type ComponentChildren,
  Fragment,
  h,
  isValidElement,
  type VNode,
} from 'preact';
import { reportExposure } from './analytics/exposureSink';
import { ContentSelector } from './editor/ContentSelector';
import type { HTMLComponents } from './html/types';
import { type IntlayerNode, renderIntlayerNode } from './IntlayerNode';
import { renderPreactElement } from './preactElement/renderPreactElement';
import {
  HTMLSuspenseRenderer,
  MarkdownMetadataSuspenseRenderer,
  MarkdownSuspenseRenderer,
} from './renderers';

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

/** Intlayer node plugin. Wraps every text leaf in an `IntlayerNode`. */
export const intlayerNodePlugins: Plugins = {
  id: 'intlayer-node-plugin',
  canHandle: (node) =>
    typeof node === 'bigint' ||
    typeof node === 'string' ||
    typeof node === 'number',
  transform: (_node, props) => {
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
      const {
        plugins, // Removed to avoid next error - Functions cannot be passed directly to Client Components
        ...rest
      } = props;

      return renderIntlayerNode({
        value: rest.children,
        children: (
          <ContentSelector {...rest} key={rest.children}>
            {rest.children}
          </ContentSelector>
        ),
      });
    }

    return renderIntlayerNode({
      value: props.children,
      children: props.children,
    });
  },
};

/** ---------------------------------------------
 * PREACT NODE PLUGIN
 * --------------------------------------------- */

export type PreactNodeCond<T> = T extends {
  props: any;
  key: any;
}
  ? VNode
  : never;

/**
 * Preact node plugin. Renders the Preact elements held by the content.
 *
 * With the editor, it also wraps the result of an `insert()` given a Preact
 * element, so it is kept even when no dictionary holds an element itself.
 */
export const preactNodePlugins: Plugins =
  process.env.INTLAYER_NODE_TYPE_PREACT_NODE === 'false' &&
  (process.env.INTLAYER_EDITOR_ENABLED === 'false' ||
    process.env.INTLAYER_NODE_TYPE_INSERTION === 'false')
    ? fallbackPlugin
    : {
        id: 'preact-node-plugin',
        canHandle: (node) =>
          typeof node === 'object' &&
          typeof node.props !== 'undefined' &&
          // Preact leaves the key of an element undefined when it has none
          (typeof node.key !== 'undefined' || isValidElement(node)),

        transform: (
          node,
          {
            plugins, // Removed to avoid next error - Functions cannot be passed directly to Client Components
            ...rest
          }
        ) => {
          if (process.env.INTLAYER_ANALYTICS_ENABLED !== 'false') {
            reportExposure({
              dictionaryKey: rest.dictionaryKey,
              keyPath: rest.keyPath,
              locale: rest.locale,
              nodeType: 'preact-node',
            });
          }

          return renderIntlayerNode({
            ...rest,
            value: '[[preact-element]]',
            children:
              process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
              editor.enabled ? (
                <ContentSelector {...rest}>
                  {renderPreactElement(node)}
                </ContentSelector>
              ) : (
                renderPreactElement(node)
              ),
          });
        },
      };

/** ---------------------------------------------
 * INSERTION PLUGIN
 * --------------------------------------------- */

export type InsertionCond<T, _S, L extends LocalesValues> = T extends Record<
  NodeKey<typeof NodeTypes.INSERTION>,
  infer I
> &
  Record<NodeAttributeKeys['fields'], readonly (infer F)[]>
  ? <V extends { [K in Extract<F, string>]: string | number | VNode }>(
      values: V
    ) => I extends string
      ? V[keyof V] extends string | number
        ? IntlayerNode<string>
        : IntlayerNode<VNode>
      : DeepTransformContent<I, L> // Delegate nested nodes (like enumerations) back to the core
  : never;

/**
 * Joins the values to the template, as a fragment when one is a VNode
 */
const joinInsertion: InsertValues = (template, values) => {
  const { isSimple, parts } = splitInsertionTemplate<ComponentChildren>(
    template,
    values
  );

  if (isSimple) return parts;

  return h(
    Fragment,
    null,
    ...(parts as ComponentChildren[]).map((part, index) =>
      h(Fragment, { key: index }, part)
    )
  );
};

/** Insertion plugin for Preact. Handles component/node insertion. */
export const insertionPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_INSERTION === 'false'
    ? fallbackPlugin
    : /* @__PURE__ */ createInsertionPlugin(joinInsertion);

/**
 * MARKDOWN PLUGIN
 */

export type MarkdownStringCond<T> = T extends string
  ? IntlayerNode<
      string,
      {
        metadata: DeepTransformContent<string>;
        use: (components?: HTMLComponents<'permissive', {}>) => VNode;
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
            transform: (metadataNode, props) =>
              renderIntlayerNode({
                ...props,
                value: metadataNode,
                children:
                  process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                  editor.enabled ? (
                    <ContentSelector {...rest}>
                      <MarkdownMetadataSuspenseRenderer
                        {...rest}
                        metadataKeyPath={props.keyPath}
                      >
                        {node}
                      </MarkdownMetadataSuspenseRenderer>
                    </ContentSelector>
                  ) : (
                    <MarkdownMetadataSuspenseRenderer
                      {...rest}
                      metadataKeyPath={props.keyPath}
                    >
                      {node}
                    </MarkdownMetadataSuspenseRenderer>
                  ),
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
                children:
                  process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                  editor.enabled ? (
                    <ContentSelector {...rest}>
                      <MarkdownSuspenseRenderer
                        {...rest}
                        components={components}
                      >
                        {node}
                      </MarkdownSuspenseRenderer>
                    </ContentSelector>
                  ) : (
                    <MarkdownSuspenseRenderer {...rest} components={components}>
                      {node}
                    </MarkdownSuspenseRenderer>
                  ),
                additionalProps: {
                  use: render,
                },
              }),
              'metadata',
              getMetadataNodes
            );

          return render() as any;
        },
      };

export type MarkdownCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.MARKDOWN>,
  infer M
> & { [Key in NodeAttributeKeys['tags']]?: infer U } & {
  [Key in NodeAttributeKeys['metadata']]?: infer V;
}
  ? IntlayerNode<
      M,
      {
        use: (components?: HTMLComponents<'permissive', U>) => VNode;
        metadata: DeepTransformContent<V>;
      }
    >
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
  ? IntlayerNode<
      I,
      {
        use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<I>;
      }
    >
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
          // `children` is dropped deliberately: `HTMLRenderer` resolves its
          // content as `children || html`, so forwarding the raw node here would
          // shadow the HTML string and render nothing.
          const { plugins, children: _nodeChildren, ...rest } = props;

          // Type-safe render function that accepts properly typed components
          const render = (userComponents?: HTMLComponents): VNode =>
            renderIntlayerNode({
              ...rest,
              value: html,
              children:
                process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                editor.enabled
                  ? h(
                      ContentSelector,
                      { ...rest },
                      h(HTMLSuspenseRenderer, {
                        ...rest,
                        html,
                        components: userComponents,
                      })
                    )
                  : h(HTMLSuspenseRenderer, {
                      ...rest,
                      html,
                      components: userComponents,
                    }),
              additionalProps: { use: render },
            }) as any;

          return render();
        },
      };

/** ---------------------------------------------
 * PLUGINS RESULT
 * --------------------------------------------- */

export interface IInterpreterPluginPreact<T, S, L extends LocalesValues> {
  preactNode: PreactNodeCond<T>;
  preactIntlayerNode: IntlayerNodeCond<T>;
  preactInsertion: InsertionCond<T, S, L>;
  preactMarkdown: MarkdownCond<T>;
  preactHtml: HTMLPluginCond<T>;
}

/**
 * Insert this type as param of `DeepTransformContent` to avoid `intlayer` package pollution.
 *
 * Otherwise the the `preact-intlayer` plugins will override the types of `intlayer` functions.
 */
export type IInterpreterPluginState = Omit<
  IInterpreterPluginStateCore,
  'insertion' // Remove insertion type from core package
> & {
  preactNode: true;
  preactIntlayerNode: true;
  preactInsertion: true;
  preactMarkdown: true;
  preactHtml: true;
};

export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

/**
 * Get the plugins array for Preact content transformation.
 * This function is used by both getIntlayer and getDictionary to ensure consistent plugin configuration.
 */
export const getPlugins = /* @__PURE__ */ createPluginsGetter(
  intlayerNodePlugins,
  [preactNodePlugins, insertionPlugin, markdownPlugin, htmlPlugin]
);
