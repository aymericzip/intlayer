import { internationalization } from '@intlayer/config/built';
import { isEnabled as isEditorEnabled } from '@intlayer/core/editor';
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
  splitInsertionTemplate,
  transformInterpolableNode,
  translationPlugin,
} from '@intlayer/core/interpreter';
import { getMarkdownMetadata } from '@intlayer/core/markdown';
import type {
  HTMLContent,
  InsertionContent,
  MarkdownContent,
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
import { wrapInContentSelector } from './editor/contentSelectorHTML';
import { useHTML } from './html/installIntlayerHTML';
import { renderHTML } from './html/renderHTML';
import type { HTMLComponents } from './html/types';
import {
  compileMarkdown,
  type MarkdownCompilerOptions,
} from './markdown/compiler';
import { useMarkdown } from './markdown/installIntlayerMarkdown';
import {
  type IntlayerNode as IntlayerNodeCore,
  renderIntlayerNode,
  renderLazyIntlayerNode,
  type WrapHTML,
} from './renderIntlayerNode';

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
 * Wraps the HTML of a node in the editor selector, inside the editor frame
 * only: elsewhere, and on the server, the HTML is left as is, as the
 * `ContentSelector` of `react-intlayer` does.
 */
const getEditorWrapHTML = (props: {
  keyPath?: KeyPath[];
  dictionaryKey?: string;
}): WrapHTML | undefined =>
  process.env.INTLAYER_EDITOR_ENABLED !== 'false' && isEditorEnabled
    ? (html) => wrapInContentSelector(html, props.keyPath, props.dictionaryKey)
    : undefined;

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

    // String coercion is the text, with the editor on too: `toHTML()` returns
    // the HTML to insert, wrapped in the editor selector inside its frame
    return renderIntlayerNode({
      value: props.children as string,
      children: props.children,
      wrapHTML: getEditorWrapHTML(props),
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
        /**
         * HTML of the markdown rendered with the given components, over the
         * ones of `installIntlayerMarkdown`. Wrapped in the editor selector
         * inside the editor frame, as `toHTML()`.
         */
        use: (components?: HTMLComponents<'permissive', {}>) => string;
      }
    >
  : never;

export const markdownStringPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_MARKDOWN === 'false'
    ? fallbackPlugin
    : {
        id: 'markdown-string-plugin',
        canHandle: (node) => typeof node === 'string',
        transform: (node: string, props, deepTransformNode) => {
          const { plugins: _plugins, ...rest } = props;
          const metadataPlugins: Plugins = {
            id: 'markdown-metadata-plugin',
            canHandle: (metadataNode) =>
              typeof metadataNode === 'string' ||
              typeof metadataNode === 'number' ||
              typeof metadataNode === 'boolean' ||
              !metadataNode,
            // Displays its own value, not the markdown it comes from
            transform: (metadataNode) =>
              renderIntlayerNode({ value: metadataNode }),
          };

          // The front matter is parsed on the first read of `.metadata`
          const getMetadataNodes = () =>
            deepTransformNode(getMarkdownMetadata(node) ?? {}, {
              plugins: [metadataPlugins],
              dictionaryKey: rest.dictionaryKey,
              keyPath: [],
            });

          const wrapHTML = getEditorWrapHTML(props);

          // The provider's renderer and components, as the markdown renderer
          // of `react-intlayer` uses them
          const compile = (
            components?: HTMLComponents<'permissive', {}>
          ): string => {
            const provider = useMarkdown();
            const mergedComponents = {
              ...provider.components,
              ...components,
            } as HTMLComponents<'permissive', {}>;
            const rendered = provider.renderMarkdown(
              node,
              undefined,
              mergedComponents
            );

            // A renderer resolving later cannot fill a synchronous value
            return typeof rendered === 'string'
              ? rendered
              : compileMarkdown(node, {
                  components:
                    mergedComponents as MarkdownCompilerOptions['components'],
                });
          };

          // The node displays its source: the HTML is compiled on the first
          // read of `.value` or `toHTML()`
          return defineLazyProperty(
            renderLazyIntlayerNode({
              getValue: () => compile(),
              children: node,
              wrapHTML,
              additionalProps: {
                use: (components?: HTMLComponents<'permissive', {}>) => {
                  const html = compile(components);

                  return wrapHTML ? wrapHTML(html) : html;
                },
              },
            }),
            'metadata',
            getMetadataNodes
          );
        },
      };

/** Value of a front matter field. */
export type MarkdownMetadataValue = string | number | boolean;

/**
 * Front matter of a Markdown node whose type declares none, such as
 * `md(t({ en: '---\ntitle: …\n---' }))`: every field is a node.
 */
export type MarkdownMetadataFields = Record<
  string,
  IntlayerNode<MarkdownMetadataValue>
>;

/**
 * A Markdown node: displays as its source, `.value` and `toHTML()` hold the
 * rendered HTML, `.use()` renders it with components, `.metadata` holds the
 * front matter.
 */
export type MarkdownCond<T> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.MARKDOWN]: unknown;
  tags?: infer Tags;
  metadata?: infer Metadata;
}
  ? IntlayerNode<
      string,
      {
        /**
         * HTML of the markdown rendered with the given components, over the
         * ones of `installIntlayerMarkdown`. Wrapped in the editor selector
         * inside the editor frame, as `toHTML()`.
         */
        use: (components?: HTMLComponents<'permissive', Tags>) => string;
        metadata: unknown extends Metadata
          ? MarkdownMetadataFields
          : DeepTransformContent<Metadata>;
      }
    >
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

/**
 * An HTML node: displays as its source, `.value` and `toHTML()` hold the
 * rendered HTML, `.use()` renders it with components.
 */
export type HTMLPluginCond<T> = T extends {
  nodeType: NodeType | string;
  [NodeTypes.HTML]: unknown;
  tags?: infer U;
}
  ? IntlayerNode<
      string,
      {
        /**
         * HTML rendered with the given components, over the ones of
         * `installIntlayerHTML`. Wrapped in the editor selector inside the
         * editor frame, as `toHTML()`.
         */
        use: (components?: HTMLComponents<'permissive', U>) => string;
      }
    >
  : never;

export const htmlPlugin: Plugins =
  process.env.INTLAYER_NODE_TYPE_HTML === 'false'
    ? fallbackPlugin
    : {
        id: 'html-plugin',
        canHandle: (node) =>
          typeof node === 'object' && node?.nodeType === NodeTypes.HTML,
        transform: (node: HTMLContent<string>, props) => {
          const htmlSource = node[NodeTypes.HTML];
          const wrapHTML = getEditorWrapHTML(props);

          // The provider's components, as the HTML renderer of
          // `react-intlayer` uses them
          const render = (components?: HTMLComponents<'permissive', {}>) =>
            renderHTML(htmlSource, {
              components: {
                ...useHTML().components,
                ...components,
              } as HTMLComponents<'permissive', {}>,
            });

          // The node displays its source: the HTML is rendered on the first
          // read of `.value` or `toHTML()`
          return renderLazyIntlayerNode({
            getValue: () => render(),
            children: htmlSource,
            wrapHTML,
            additionalProps: {
              use: (components?: HTMLComponents<'permissive', {}>) => {
                const html = render(components);

                return wrapHTML ? wrapHTML(html) : html;
              },
            },
          });
        },
      };

/** ---------------------------------------------
 * PLUGINS RESULT
 * --------------------------------------------- */

export interface IInterpreterPluginVanilla<T, S, L extends LocalesValues> {
  vanillaIntlayerNode: IntlayerNodeCond<T>;
  vanillaInsertion: InsertionCond<T, S, L>;
  vanillaMarkdown: MarkdownCond<T>;
  vanillaHtml: HTMLPluginCond<T>;
}

/**
 * Insert this type as param of `DeepTransformContent` to avoid `intlayer` package pollution.
 *
 * Otherwise the `vanilla-intlayer` plugins will override the types of `intlayer` functions.
 * Use `getIntlayer` from `vanilla-intlayer` (not from `intlayer`) to get properly typed
 * `IntlayerNode` wrappers with `.value` access on string/number content.
 */
export type IInterpreterPluginState = Omit<
  IInterpreterPluginStateCore,
  'insertion'
> & {
  vanillaIntlayerNode: true;
  vanillaInsertion: true;
  vanillaMarkdown: true;
  vanillaHtml: true;
};

export type DeepTransformContent<
  T,
  L extends LocalesValues = DeclaredLocales,
> = DeepTransformContentCore<T, IInterpreterPluginState, L>;

const pluginsCache = new Map<string, Plugins[]>();

/**
 * Get the plugins array for Vanilla content transformation.
 * This function is used by both getIntlayer and getDictionary to ensure consistent plugin configuration.
 */
export const getPlugins = (
  locale?: LocalesValues,
  fallback = true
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
    insertionPlugin,
    markdownPlugin,
    htmlPlugin,
  ] as Plugins[];

  // Plugins disabled at build time never match: skip them on every node
  const enabledPlugins = plugins.filter((plugin) => plugin !== fallbackPlugin);

  pluginsCache.set(cacheKey, enabledPlugins);

  return enabledPlugins;
};
