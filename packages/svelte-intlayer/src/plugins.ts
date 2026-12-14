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
import { default as ContentSelector } from './editor/ContentSelector.svelte';
import { HTMLRenderer } from './html/index';
import type { HTMLComponents } from './html/types';
import { type IntlayerNode, renderIntlayerNode } from './renderIntlayerNode';

// Lazy pre-load heavy modules — creates separate code-split chunks.
// Guarded by tree-shake constants so bundlers can eliminate the dynamic import()
// entirely when the feature is disabled at build time.
let _getMarkdownMetadata: ((s: string) => any) | null = null;
let _compile: ((s: string, opts: any, ctx?: any) => any) | null = null;
let _svelteHtmlRuntime: any = null;
let _HTMLWithSelector: any = null;

/** Renderer components resolved from the code-split markdown chunk. */
type MarkdownRendererModules = {
  MarkdownMetadataRenderer: any;
  MarkdownMetadataWithSelector: any;
  MarkdownRenderer: any;
  MarkdownWithSelector: any;
};

/**
 * Kept as a promise rather than being unwrapped into module-level variables:
 * a dictionary interpreted during the first synchronous render would otherwise
 * snapshot a still-`null` renderer, and `IntlayerNodeWrapper` would silently
 * fall back to printing the raw markdown source (`**bold**`) forever.
 */
let markdownRendererModulesPromise: Promise<MarkdownRendererModules> | null =
  null;

if (process.env.INTLAYER_NODE_TYPE_MARKDOWN !== 'false') {
  void import('@intlayer/core/markdown')
    .then((m) => {
      _getMarkdownMetadata = m.getMarkdownMetadata;
      _compile = m.compile;
    })
    .catch(() => {});

  markdownRendererModulesPromise = Promise.all([
    import('./markdown/MarkdownMetadataRenderer.svelte'),
    import('./markdown/MarkdownMetadataWithSelector.svelte'),
    import('./markdown/MarkdownRenderer.svelte'),
    import('./markdown/MarkdownWithSelector.svelte'),
    import('./markdown/runtime'),
  ]).then(
    ([
      metadataRendererModule,
      metadataWithSelectorModule,
      rendererModule,
      withSelectorModule,
      runtimeModule,
    ]) => {
      _svelteHtmlRuntime = runtimeModule.svelteHtmlRuntime;

      return {
        MarkdownMetadataRenderer: metadataRendererModule.default,
        MarkdownMetadataWithSelector: metadataWithSelectorModule.default,
        MarkdownRenderer: rendererModule.default,
        MarkdownWithSelector: withSelectorModule.default,
      };
    }
  );

  // Read later by `resolveMarkdownRenderer`, so the rejection must stay on the
  // promise: a `.catch()` chained into it would resolve with `undefined` and be
  // mistaken for loaded renderers. Handle it on the side instead, so an aborted
  // chunk load never escapes as an unhandled rejection.
  markdownRendererModulesPromise.catch(() => {});
}

if (process.env.INTLAYER_NODE_TYPE_HTML !== 'false') {
  void import('./html/HTMLWithSelector.svelte')
    .then((m) => (_HTMLWithSelector = m.default))
    .catch(() => {});
}

/**
 * Resolves the Svelte component that renders a markdown node, awaiting the
 * code-split chunk so the renderer is never lost to a load race.
 *
 * @param pickMetadataRenderer - Selects the metadata renderer instead of the
 * content renderer.
 * @returns A promise for the renderer, or `undefined` when markdown nodes are
 * tree-shaken out of the bundle.
 */
const resolveMarkdownRenderer = (
  pickMetadataRenderer: boolean = false
): Promise<any> | undefined => {
  const useEditorSelector =
    process.env.INTLAYER_EDITOR_ENABLED !== 'false' && editor.enabled;

  return markdownRendererModulesPromise?.then((modules) => {
    if (pickMetadataRenderer) {
      return useEditorSelector
        ? (modules.MarkdownMetadataWithSelector ??
            modules.MarkdownMetadataRenderer)
        : modules.MarkdownMetadataRenderer;
    }

    return useEditorSelector
      ? (modules.MarkdownWithSelector ?? modules.MarkdownRenderer)
      : modules.MarkdownRenderer;
  });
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
          // most markdown is only rendered
          let metadataNodes: unknown;
          const getMetadataNodes = () =>
            (metadataNodes ??=
              deepTransformNode(_getMarkdownMetadata?.(node) ?? {}, {
                plugins: [metadataPlugins],
                dictionaryKey: rest.dictionaryKey,
                keyPath: [],
              }) ?? {});

          const render = (components?: any): any =>
            defineLazyProperty(
              renderIntlayerNode({
                value: node,
                component: resolveMarkdownRenderer(),
                props: {
                  ...rest,
                  value: node,
                  ...components,
                },
                additionalProps: {
                  use: render,
                  toString: () =>
                    _compile?.(
                      node,
                      { runtime: _svelteHtmlRuntime, components: components },
                      {}
                    ) ?? node,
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
                  ? (_HTMLWithSelector ?? HTMLRenderer)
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
