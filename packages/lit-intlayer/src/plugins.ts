import { isEnabled as isEditorEnabled } from '@intlayer/core/editor';
import {
  createInsertionPlugin,
  createPluginsGetter,
  type DeepTransformContent as DeepTransformContentCore,
  fallbackPlugin,
  getInsertion,
  type IInterpreterPluginState as IInterpreterPluginStateCore,
  type MergedTextFields,
  type Plugins,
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
import { html, type TemplateResult } from 'lit';
import { reportExposure } from './analytics/exposureSink';
import { getIntlayerClient } from './client/installIntlayer';
import { useHTML } from './html/installIntlayerHTML';
import { renderHTMLContent, toLitValue } from './html/renderHTMLContent';
import type { HTMLComponents } from './html/types';
import { createLitHTMLNode, type LitHTMLNodeMembers } from './litHTMLNode';
import { compileMarkdownNode } from './markdown/compileMarkdownNode';
import { getInstalledMarkdown } from './markdown/markdownClient';
import { renderMarkdownResult } from './markdown/renderMarkdownResult';
import {
  type IntlayerNode as IntlayerNodeCore,
  renderIntlayerNode,
} from './renderIntlayerNode';

/**
 * Wraps rendered content in the selector of the visual editor, so the editor
 * can highlight and edit it.
 */
const wrapWithContentSelector = (
  content: unknown,
  keyPath: KeyPath[] | undefined,
  dictionaryKey: string | undefined
): TemplateResult =>
  html`<intlayer-content-selector-wrapper
    key-path=${JSON.stringify(keyPath ?? [])}
    dictionary-key=${dictionaryKey ?? ''}
    >${content}</intlayer-content-selector-wrapper
  >`;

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

/**
 * Wraps string/number leaf values in an IntlayerNode so they carry
 * `.value`, `.raw`, `toString()`, and `__update()`.
 * When the visual editor runs the page, wraps the content with
 * `<intlayer-content-selector-wrapper>` so the editor can highlight it.
 */
export const intlayerNodePlugins: Plugins = {
  id: 'intlayer-node-plugin',
  canHandle: (node) =>
    typeof node === 'bigint' ||
    typeof node === 'string' ||
    typeof node === 'number',
  transform: (_node, { children, keyPath, dictionaryKey, locale }) => {
    // Node-level analytics: record which content is resolved for display.
    // No-op (and dead-code-eliminated) when analytics is disabled.
    if (process.env.INTLAYER_ANALYTICS_ENABLED !== 'false') {
      reportExposure({ dictionaryKey, keyPath, locale, nodeType: 'text' });
    }

    // Like the React `ContentSelector`: only inside the editor frame
    if (process.env.INTLAYER_EDITOR_ENABLED !== 'false' && isEditorEnabled) {
      const rawString = String(children ?? '');

      return createLitHTMLNode(
        wrapWithContentSelector(rawString, keyPath, dictionaryKey),
        rawString
      );
    }

    return renderIntlayerNode({
      value: children as string,
      children,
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
  ? <V extends { [K in Extract<F, string>]: string | number }>(
      values: V
    ) => I extends string ? IntlayerNode<string> : DeepTransformContent<I, L>
  : never;

/** Insertion plugin. Values are primitives: the result is always text. */
export const insertionPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_INSERTION === 'false'
    ? fallbackPlugin
    : /* @__PURE__ */ createInsertionPlugin(getInsertion);

/** ---------------------------------------------
 * MARKDOWN PLUGIN
 * --------------------------------------------- */

export type MarkdownStringCond<T> = T extends string
  ? IntlayerNode<
      string,
      {
        metadata: DeepTransformContent<string>;
        /** Renders the markdown with these components, over the provider ones. */
        use: (
          components?: HTMLComponents<'permissive', {}>
        ) => IntlayerNode<string>;
      }
    >
  : never;

/**
 * Renders markdown with the provider of `installIntlayerMarkdown` (its render
 * function and components), the call-site components winning, like the
 * `MarkdownProvider` of `react-intlayer`.
 */
const renderMarkdownNode = (
  markdown: string,
  components?: HTMLComponents<'permissive', {}>
): unknown => {
  const provider = getInstalledMarkdown();

  return renderMarkdownResult(
    provider
      ? provider.renderMarkdown(markdown, undefined, {
          ...provider.components,
          ...components,
        })
      : compileMarkdownNode(markdown, { components })
  );
};

/** Markdown string plugin. Replaces string node with a component that render the markdown. */
export const markdownStringPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? fallbackPlugin
    : {
        id: 'markdown-string-plugin',
        canHandle: (node) => typeof node === 'string',
        transform: (node: string, props, deepTransformNode) => {
          const { keyPath, dictionaryKey } = props;

          const metadataPlugins: Plugins = {
            id: 'markdown-metadata-plugin',
            canHandle: (metadataNode) =>
              typeof metadataNode === 'string' ||
              typeof metadataNode === 'number' ||
              typeof metadataNode === 'boolean' ||
              !metadataNode,
            transform: (metadataNode, subProps) =>
              renderIntlayerNode({
                ...subProps,
                value: metadataNode,
                children: node,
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
                dictionaryKey,
                keyPath: [],
              }
            ));

          const render = (
            components?: HTMLComponents<'permissive', {}>
          ): unknown => {
            const rendered = renderMarkdownNode(node, components);

            return defineLazyProperty(
              createLitHTMLNode(
                process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
                  isEditorEnabled
                  ? wrapWithContentSelector(rendered, keyPath, dictionaryKey)
                  : rendered,
                node,
                { use: render }
              ),
              'metadata',
              getMetadataNodes
            );
          };

          return render();
        },
      };

/** Members of a Markdown node: its source, `.use()` and the front matter. */
export type MarkdownCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.MARKDOWN>,
  infer M
> & { [Key in NodeAttributeKeys['tags']]?: infer U } & {
  [Key in NodeAttributeKeys['metadata']]?: infer V;
}
  ? LitHTMLNodeMembers & {
      /** Renders the markdown with these components, over the provider ones. */
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<M>;
      metadata: DeepTransformContent<V>;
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
            { type: NodeTypes.MARKDOWN },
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

/** Members of an HTML node: its source and `.use()`. */
export type HTMLPluginCond<T> = T extends Record<
  NodeKey<typeof NodeTypes.HTML>,
  infer I
> & { [Key in NodeAttributeKeys['tags']]?: infer U }
  ? LitHTMLNodeMembers & {
      /**
       * Renders the HTML with these components, over the ones of
       * `installIntlayerHTML`. Components return a Lit template or HTML.
       */
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<I>;
    }
  : never;

export const htmlPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? fallbackPlugin
    : {
        id: 'html-plugin',
        canHandle: (node) => NodeTypes.isNodeOfType(node, NodeTypes.HTML),
        transform: (node: HTMLContent<string>, props) => {
          const htmlString = NodeTypes.getNodeContent(node, NodeTypes.HTML);
          const { keyPath, dictionaryKey } = props;

          const render = (
            components?: HTMLComponents<'permissive', {}>
          ): unknown => {
            const mergedComponents = {
              ...useHTML().components,
              ...components,
            };
            // Without component the source renders as written
            const rendered = Object.keys(mergedComponents).length
              ? toLitValue(renderHTMLContent(htmlString, mergedComponents))
              : htmlString;

            return createLitHTMLNode(
              process.env.INTLAYER_EDITOR_ENABLED !== 'false' && isEditorEnabled
                ? wrapWithContentSelector(
                    toLitValue(rendered),
                    keyPath,
                    dictionaryKey
                  )
                : rendered,
              htmlString,
              { use: render }
            );
          };

          return render();
        },
      };

/** ---------------------------------------------
 * PLUGINS RESULT
 * --------------------------------------------- */

export interface IInterpreterPluginLit<T, S, L extends LocalesValues> {
  litIntlayerNode: IntlayerNodeCond<T>;
  litInsertion: InsertionCond<T, S, L>;
  litMarkdown: MarkdownCond<T>;
  litHtml: HTMLPluginCond<T>;
}

export type IInterpreterPluginState = Omit<
  IInterpreterPluginStateCore,
  'insertion'
> & {
  litIntlayerNode: true;
  litInsertion: true;
  litMarkdown: true;
  litHtml: true;
};

export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

const getCachedPlugins = /* @__PURE__ */ createPluginsGetter(
  intlayerNodePlugins,
  [insertionPlugin, markdownPlugin, htmlPlugin]
);

export const getPlugins = (
  locale?: LocalesValues,
  fallback = true
): Plugins[] =>
  getCachedPlugins(
    locale ??
      ((typeof window !== 'undefined' && getIntlayerClient()?.locale) as
        | LocalesValues
        | undefined),
    fallback
  );
