import { editor, internationalization } from '@intlayer/config/built';
import {
  conditionPlugin,
  type DeepTransformContent as DeepTransformContentCore,
  enumerationPlugin,
  fallbackPlugin,
  filePlugin,
  genderPlugin,
  getHTML,
  type IInterpreterPluginState as IInterpreterPluginStateCore,
  isInterpolableWrapperNode,
  type MergedTextFields,
  nestedPlugin,
  type Plugins,
  pluralPlugin,
  resolveInsertedSelector,
  resolveInterpreterLocale,
  selectPlugin,
  splitInsertionTemplate,
  transformInterpolableNode,
  translationPlugin,
} from '@intlayer/core/interpreter';
import {
  type CompileOptions,
  compileWithOptions,
  getMarkdownMetadata,
} from '@intlayer/core/markdown';
import type {
  HTMLContent,
  InsertionContent,
  MarkdownContent,
} from '@intlayer/core/transpiler';
import {
  defineLazyProperty,
  getIntlayerNodePrototype,
} from '@intlayer/core/utils';
import type { KeyPath } from '@intlayer/types/keyPath';
import type {
  DeclaredLocales,
  LocalesValues,
  ResolvedEditor,
} from '@intlayer/types/module_augmentation';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import type { TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { html, unsafeStatic } from 'lit/static-html.js';
import { getIntlayerClient } from './client/installIntlayer';
import type { HTMLComponents, LitHTMLComponent } from './html/types';
import { litRuntime } from './markdown/runtime';
import {
  type IntlayerNode as IntlayerNodeCore,
  renderIntlayerNode,
} from './renderIntlayerNode';

/**
 * Compile markdown to an HTML string using the Lit runtime.
 * Inline here to avoid a cross-entry circular import with markdown/compiler.
 */
const compileMarkdown = (markdown = '', options: CompileOptions = {}): string =>
  compileWithOptions(markdown, litRuntime, options) as string;

/**
 * Creates a Lit-renderable node for raw HTML/compiled markdown.
 *
 * The returned object is an `unsafeHTML` DirectiveResult, or a copy of a
 * TemplateResult, so that Lit's template engine renders it as HTML, while
 * string coercion (`.toString()`, `String(node)`) still returns the raw source
 * string for editor tooling and serialization.
 */
const createLitHTMLNode = (
  content: string | TemplateResult | any[],
  rawStr: string,
  additionalProps: Record<string, unknown> = {}
): any => {
  const result =
    typeof content === 'string'
      ? unsafeHTML(content)
      : Array.isArray(content)
        ? content
        : content;

  // The directive result built here becomes the node itself. A caller's
  // template or array, or a frozen result, is copied instead
  const isOwnResult = typeof content === 'string' && !Object.isFrozen(result);
  const isArrayResult = Array.isArray(result);
  const node = Object.assign(
    isOwnResult ? result : isArrayResult ? [...result] : { ...result },
    additionalProps,
    {
      value: rawStr,
      raw: rawStr,
      [Symbol.iterator]: undefined,
      __update: () => {},
      isJSX: true,
    }
  );

  // Serves `${node}` and the string members from the raw source, after the
  // assignments above so they never walk a Proxy in the prototype chain
  return Object.setPrototypeOf(
    node,
    getIntlayerNodePrototype(
      rawStr,
      isArrayResult ? Array.prototype : Object.prototype
    )
  );
};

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

const escapeHtmlAttr = (str: string): string =>
  str.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const escapeHtmlText = (str: string): string =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Wraps string/number leaf values in an IntlayerNode so they carry
 * `.value`, `.raw`, `toString()`, and `__update()`.
 * When the editor is enabled, wraps the content with
 * `<intlayer-content-selector-wrapper>` so the visual editor can highlight it.
 */
export const intlayerNodePlugins: Plugins = {
  id: 'intlayer-node-plugin',
  canHandle: (node) =>
    typeof node === 'bigint' ||
    typeof node === 'string' ||
    typeof node === 'number',
  transform: (_node, { children, keyPath, dictionaryKey }) => {
    if (process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor.enabled) {
      const rawStr = String(children ?? '');
      const htmlStr = `<intlayer-content-selector-wrapper key-path="${escapeHtmlAttr(JSON.stringify(keyPath ?? []))}" dictionary-key="${escapeHtmlAttr(String(dictionaryKey ?? ''))}">${escapeHtmlText(rawStr)}</intlayer-content-selector-wrapper>`;
      return createLitHTMLNode(htmlStr, rawStr);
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

export type InsertionCond<T, _S, L extends LocalesValues> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.INSERTION]: infer I;
  fields: readonly (infer F)[];
}
  ? <V extends { [K in Extract<F, string>]: string | number }>(
      values: V
    ) => I extends string ? IntlayerNode<string> : DeepTransformContent<I, L>
  : never;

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
            { type: NodeTypes.INSERTION },
          ];

          const children = node[NodeTypes.INSERTION];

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
                [K in InsertionContent['fields'][number]]: string | number;
              }) => {
                const result = splitInsertionTemplate(
                  transformedResult,
                  values
                );
                const resultStr = result.isSimple
                  ? (result.parts as string)
                  : (result.parts as string[]).join('');

                return deepTransformNode(resultStr, {
                  ...subProps,
                  plugins: props.plugins,
                  children: resultStr,
                });
              };
            },
          };

          const transformed = deepTransformNode(children, {
            ...props,
            children,
            keyPath: newKeyPath,
            plugins: [insertionStringPlugin, ...(props.plugins ?? [])],
          });

          return resolveInsertedSelector(children, transformed);
        },
      };

/** ---------------------------------------------
 * MARKDOWN PLUGIN
 * --------------------------------------------- */

export type MarkdownStringCond<T> = T extends string
  ? IntlayerNode<
      string,
      {
        metadata: DeepTransformContent<string>;
        /** Returns the raw markdown string; render with compileMarkdown() or <intlayer-markdown>. */
        use: (components?: HTMLComponents<'permissive', {}>) => string;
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
          const { plugins: _plugins, ...rest } = props;
          const { keyPath, dictionaryKey } = rest;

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
          const getMetadataNodes = () =>
            deepTransformNode(getMarkdownMetadata(node) ?? {}, {
              plugins: [metadataPlugins],
              dictionaryKey: rest.dictionaryKey,
              keyPath: [],
            });

          const compiled = compileMarkdown(node);

          const use = (components?: any) => {
            const rendered = compileMarkdown(node, { components });

            if (
              process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
              editor.enabled
            ) {
              const wrappedHTML = `<intlayer-content-selector-wrapper key-path="${escapeHtmlAttr(JSON.stringify(keyPath ?? []))}" dictionary-key="${escapeHtmlAttr(String(dictionaryKey ?? ''))}">${rendered}</intlayer-content-selector-wrapper>`;
              return createLitHTMLNode(wrappedHTML, node);
            }

            return createLitHTMLNode(rendered, node);
          };

          if (
            process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
            editor.enabled
          ) {
            const wrappedHTML = `<intlayer-content-selector-wrapper key-path="${escapeHtmlAttr(JSON.stringify(keyPath ?? []))}" dictionary-key="${escapeHtmlAttr(String(dictionaryKey ?? ''))}">${compiled}</intlayer-content-selector-wrapper>`;
            return defineLazyProperty(
              createLitHTMLNode(wrappedHTML, node, { use }),
              'metadata',
              getMetadataNodes
            );
          }

          return defineLazyProperty(
            createLitHTMLNode(compiled, node, { use }),
            'metadata',
            getMetadataNodes
          );
        },
      };

export type MarkdownCond<T> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.MARKDOWN]: infer M;
  metadata?: infer U;
  tags?: infer U;
}
  ? {
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<M>;
      metadata: DeepTransformContent<U>;
    }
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
            { type: NodeTypes.MARKDOWN },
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
      /** Returns the raw HTML string; render with unsafeHTML() or <intlayer-html>. */
      use: (components?: HTMLComponents<'permissive', U>) => IntlayerNode<I>;
    }
  : never;

export const htmlPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? fallbackPlugin
    : {
        id: 'html-plugin',
        canHandle: (node) =>
          typeof node === 'object' && node?.nodeType === NodeTypes.HTML,
        transform: (node: HTMLContent<string>, props) => {
          const htmlStr = node[NodeTypes.HTML] as string;
          const { keyPath, dictionaryKey } = props;

          const use = (components: HTMLComponents<'permissive', {}> = {}) => {
            // Wrap explicit user components to ensure they return what getHTML expects
            const userComponents = Object.fromEntries(
              Object.entries(components)
                .filter(([, Component]) => Component)
                .map(([key, Component]) => [
                  key,
                  (props: any) => (Component as LitHTMLComponent)(props),
                ])
            );

            // Proxy handles standard HTML tags lazily
            const wrappedComponents = new Proxy(userComponents, {
              get(target, prop) {
                if (typeof prop === 'string' && prop in target) {
                  return target[prop];
                }
                // Fallback: wrapper for standard lowercase HTML tags
                if (typeof prop === 'string' && /^[a-z][a-z0-9]*$/.test(prop)) {
                  return (props: any) =>
                    html`<${unsafeStatic(prop)} ...${props}
                      >${props.children}</${unsafeStatic(prop)}
                    >`;
                }
                return undefined;
              },
            });

            const rendered = getHTML(htmlStr, wrappedComponents, {
              decodeEntities: false,
            });

            if (
              process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
              editor.enabled
            ) {
              const wrappedHTML = `<intlayer-content-selector-wrapper key-path="${escapeHtmlAttr(JSON.stringify(keyPath ?? []))}" dictionary-key="${escapeHtmlAttr(String(dictionaryKey ?? ''))}">${rendered}</intlayer-content-selector-wrapper>`;
              return createLitHTMLNode(wrappedHTML, htmlStr);
            }

            return createLitHTMLNode(rendered, htmlStr);
          };

          if (
            process.env.INTLAYER_EDITOR_ENABLED !== 'false' &&
            editor.enabled
          ) {
            const wrappedHTML = `<intlayer-content-selector-wrapper key-path="${escapeHtmlAttr(JSON.stringify(keyPath ?? []))}" dictionary-key="${escapeHtmlAttr(String(dictionaryKey ?? ''))}">${htmlStr}</intlayer-content-selector-wrapper>`;
            return createLitHTMLNode(wrappedHTML, htmlStr, { use });
          }

          return createLitHTMLNode(htmlStr, htmlStr, { use });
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

const pluginsCache = new Map<string, Plugins[]>();

export const getPlugins = (
  locale?: LocalesValues,
  fallback = true
): Plugins[] => {
  const currentLocale =
    locale ??
    ((typeof window !== 'undefined' && getIntlayerClient()?.locale) as
      | LocalesValues
      | undefined) ??
    resolveInterpreterLocale();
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
    insertionPlugin,
    markdownPlugin,
    htmlPlugin,
  ] as Plugins[];

  // Plugins disabled at build time never match: skip them on every node
  const enabledPlugins = plugins.filter((plugin) => plugin !== fallbackPlugin);

  pluginsCache.set(cacheKey, enabledPlugins);

  return enabledPlugins;
};
