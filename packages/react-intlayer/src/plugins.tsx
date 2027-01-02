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
import { createElement, type FC, Fragment, type ReactNode } from 'react';
import { reportExposure } from './analytics/exposureSink';
import { ContentSelector } from './editor/ContentSelector';
import type { HTMLComponents } from './html/HTMLComponentTypes';
import { type IntlayerNode, renderIntlayerNode } from './IntlayerNode';
import { renderReactElement } from './reactElement/renderReactElement';
import { useHTMLRendererPlugin, useMarkdownRendererPlugin } from './renderers';

/** ---------------------------------------------
 *  INTLAYER NODE PLUGIN
 *  --------------------------------------------- */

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
        children: <ContentSelector {...rest}>{rest.children}</ContentSelector>,
      });
    }

    return renderIntlayerNode({
      value: props.children,
      children: props.children,
    });
  },
};

/** ---------------------------------------------
 *  REACT NODE PLUGIN
 *  --------------------------------------------- */

export type ReactNodeCond<T> = T extends {
  props: any;
  key: any;
}
  ? ReactNode
  : never;

/**
 * React node plugin. Renders the React elements held by the content.
 *
 * With the editor, it also wraps the result of an `insert()` given a React
 * element, so it is kept even when no dictionary holds an element itself.
 */
export const reactNodePlugins: Plugins =
  process.env.INTLAYER_NODE_TYPE_REACT_NODE === 'false' &&
  (process.env.INTLAYER_EDITOR_ENABLED === 'false' ||
    process.env.INTLAYER_NODE_TYPE_INSERTION === 'false')
    ? fallbackPlugin
    : {
        id: 'react-node-plugin',
        canHandle: (node) =>
          typeof node === 'object' &&
          typeof node?.props !== 'undefined' &&
          typeof node.key !== 'undefined',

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
              nodeType: 'react-node',
            });
          }

          return renderIntlayerNode({
            ...rest,
            value: '[[react-element]]',
            children:
              process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
              editor.enabled ? (
                <ContentSelector {...rest}>
                  {renderReactElement(node)}
                </ContentSelector>
              ) : (
                renderReactElement(node)
              ),
          });
        },
      };

/** ---------------------------------------------
 *  INSERTION PLUGIN
 *  --------------------------------------------- */

export type InsertionCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.INSERTION>,
  infer I
> &
  Record<NodeAttributeKeys['fields'], infer Fields extends readonly string[]>
  ? <V extends { [K in Fields[number]]: ReactNode }>(
      values: V
    ) => I extends string
      ? V[keyof V] extends string | number
        ? IntlayerNode<string>
        : IntlayerNode<ReactNode>
      : DeepTransformContent<I>
  : never;

/**
 * Joins the values to the template, as a fragment when one is a React node
 */
const joinInsertion: InsertValues = (template, values) => {
  const { isSimple, parts } = splitInsertionTemplate<ReactNode>(
    template,
    values
  );

  if (isSimple) return parts;

  return createElement(
    Fragment,
    null,
    ...(parts as ReactNode[]).map((part, index) =>
      createElement(Fragment, { key: index }, part)
    )
  );
};

/** Insertion plugin for React. Handles component/node insertion. */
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
        use: (components: HTMLComponents<'permissive', {}>) => ReactNode;
      }
    >
  : never;

const MarkdownSuspenseRenderer: FC<Record<string, any>> = ({
  children,
  ...props
}) => {
  const MarkdownRendererPlugin = useMarkdownRendererPlugin();
  return createElement(MarkdownRendererPlugin as any, props, children);
};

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
                children:
                  process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                  editor.enabled ? (
                    <ContentSelector {...rest}>{metadataNode}</ContentSelector>
                  ) : (
                    metadataNode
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

          const render = (components?: HTMLComponents) =>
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
                additionalProps: { use: render },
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
> & { [Key in NodeAttributeKeys['tags']]?: infer U } & {
  [Key in NodeAttributeKeys['metadata']]?: infer V;
}
  ? IntlayerNode<
      M,
      {
        use: (components?: HTMLComponents<'permissive', U>) => ReactNode;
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
 *  HTML PLUGIN
 *  --------------------------------------------- */

/**
 * HTML conditional type that enforces:
 * - All components (Standard or Custom) are OPTIONAL in the `use()` method.
 * - Custom components props are strictly inferred from the dictionary definition.
 *
 * This ensures type safety:
 * - `html('<div>Hello <CustomComponent /></div>').use({ CustomComponent: ... })` - optional but typed
 */
export type HTMLPluginCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.HTML>,
  infer I
> & { [Key in NodeAttributeKeys['tags']]?: infer U }
  ? IntlayerNode<
      I,
      {
        use: (components?: HTMLComponents<'permissive', U>) => ReactNode;
      }
    >
  : never;

const HTMLSuspenseRenderer: FC<Record<string, any>> = (props) => {
  const HTMLRendererPlugin = useHTMLRendererPlugin();
  return createElement(HTMLRendererPlugin as any, props);
};

/** HTML plugin. Replaces node with a function that takes components => ReactNode. */
export const htmlPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? fallbackPlugin
    : {
        id: 'html-plugin',
        canHandle: (node) => NodeTypes.isNodeOfType(node, NodeTypes.HTML),

        transform: (node: HTMLContent<string>, props) => {
          const html = NodeTypes.getNodeContent(node, NodeTypes.HTML);
          const { plugins, ...rest } = props;

          // Type-safe render function that accepts properly typed components
          const render = (userComponents?: HTMLComponents): ReactNode =>
            renderIntlayerNode({
              ...rest,
              value: html,
              children:
                process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                editor.enabled ? (
                  <ContentSelector {...rest}>
                    <HTMLSuspenseRenderer
                      {...rest}
                      html={html}
                      userComponents={userComponents}
                    />
                  </ContentSelector>
                ) : (
                  <HTMLSuspenseRenderer
                    {...rest}
                    html={html}
                    userComponents={userComponents}
                  />
                ),
              additionalProps: { use: render },
            });

          return render();
        },
      };

/** ---------------------------------------------
 *  PLUGINS RESULT
 *  --------------------------------------------- */

export type IInterpreterPluginReact<T, _S, _L extends LocalesValues> = {
  reactNode: ReactNodeCond<T>;
  reactIntlayerNode: IntlayerNodeCond<T>;
  reactInsertion: InsertionCond<T>;
  reactMarkdown: MarkdownCond<T>;
  reactHtml: HTMLPluginCond<T>;
};

/**
 * Insert this type as param of `DeepTransformContent` to avoid `intlayer` package pollution.
 *
 * Otherwise the the `react-intlayer` plugins will override the types of `intlayer` functions.
 */
export type IInterpreterPluginState = Omit<
  IInterpreterPluginStateCore,
  'insertion' // Remove insertion type from core package
> & {
  reactNode: true;
  reactIntlayerNode: true;
  reactMarkdown: true;
  reactHtml: true;
  reactInsertion: true;
};

export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

/**
 * Get the plugins array for React content transformation.
 * This function is used by both getIntlayer and getDictionary to ensure consistent plugin configuration.
 */
export const getPlugins = /* @__PURE__ */ createPluginsGetter(
  intlayerNodePlugins,
  [reactNodePlugins, insertionPlugin, markdownPlugin, htmlPlugin]
);
