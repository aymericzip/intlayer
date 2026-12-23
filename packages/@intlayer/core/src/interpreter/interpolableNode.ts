import * as NodeTypes from '@intlayer/types/nodeType';
import type { NodeProps, Plugins } from './getContent/plugins';
import { getInsertion } from './getInsertion';

/**
 * A node whose textual content can carry `{{ … }}` interpolation placeholders.
 *
 * Besides plain strings, this covers `html()` and `markdown()` nodes: their
 * inner content is a raw string that may itself hold placeholders (e.g.
 * `html('<b>{{count}}</b> days')`). Enumeration/plural/insertion wrappers must
 * be able to interpolate into that inner string before the html/markdown
 * renderer turns it into a component tree.
 */
export type InterpolableNode =
  | string
  | NodeTypes.TypedNodeModel<typeof NodeTypes.HTML, string>
  | NodeTypes.TypedNodeModel<typeof NodeTypes.MARKDOWN, string>;

/**
 * Returns `true` when the node is an `html()` or `markdown()` node whose inner
 * content is a raw string eligible for `{{ … }}` interpolation.
 *
 * Each check is guarded by the corresponding `INTLAYER_NODE_TYPE_*` env flag
 * so bundlers can eliminate the branch (and downstream handling code) when the
 * html/markdown node types are tree-shaken out of the user bundle.
 */
export const isInterpolableWrapperNode = (
  node: unknown
): node is Exclude<InterpolableNode, string> => {
  if (typeof node !== 'object' || node === null) {
    return false;
  }

  return (
    (process.env.INTLAYER_NODE_TYPE_HTML !== 'false' &&
      NodeTypes.isNodeOfType(node, NodeTypes.HTML)) ||
    (process.env.INTLAYER_NODE_TYPE_MARKDOWN !== 'false' &&
      NodeTypes.isNodeOfType(node, NodeTypes.MARKDOWN))
  );
};

/**
 * Extracts the raw interpolable string from a string, `html()` or `markdown()`
 * node. Returns `undefined` for any other node so callers can fall back to
 * their default handling.
 *
 * @example
 * ```ts
 * getInterpolableContent('{{count}} days'); // '{{count}} days'
 * getInterpolableContent(html('<b>{{count}}</b>')); // '<b>{{count}}</b>'
 * getInterpolableContent(t({ en: 'Hi' })); // undefined
 * ```
 */
export const getInterpolableContent = (node: unknown): string | undefined => {
  if (typeof node === 'string') {
    return node;
  }

  if (isInterpolableWrapperNode(node)) {
    return NodeTypes.isNodeOfType(node, NodeTypes.HTML)
      ? NodeTypes.getNodeContent(node, NodeTypes.HTML)
      : NodeTypes.getNodeContent(
          node as NodeTypes.TypedNodeModel<typeof NodeTypes.MARKDOWN, string>,
          NodeTypes.MARKDOWN
        );
  }

  return undefined;
};

/**
 * Rebuilds an interpolable node from its interpolated raw string, preserving
 * the original node shape (plain string stays a string, `html()`/`markdown()`
 * nodes keep their key and attributes so the renderer still applies).
 *
 * @example
 * ```ts
 * rebuildInterpolableContent(html('<b>{{count}}</b>'), '<b>1</b>');
 * // { $html: '<b>1</b>', $tags: … }
 * ```
 */
export const rebuildInterpolableContent = <T>(
  node: T,
  interpolated: string
): T => {
  if (typeof node === 'string') {
    return interpolated as T;
  }

  if (isInterpolableWrapperNode(node)) {
    const nodeType = NodeTypes.isNodeOfType(node, NodeTypes.HTML)
      ? NodeTypes.HTML
      : NodeTypes.MARKDOWN;

    return NodeTypes.setNodeContent(node, nodeType, interpolated) as T;
  }

  return node;
};

/** Plugins resolving a node to the raw string it holds. */
const RAW_CONTENT_PLUGIN_IDS = ['translation-plugin', 'file-plugin'];

/**
 * Interpolates `{{ … }}` values into an `html()`/`markdown()` wrapper node,
 * then re-runs the transform with the parent plugin list so the html/markdown
 * renderer applies to the interpolated content.
 *
 * Shared by the plural/insertion string plugins of `@intlayer/core` and every
 * framework package — framework nodes (React elements, VNodes…) cannot be
 * injected into a raw markup string, so plain string interpolation is used.
 */
export const transformInterpolableNode = (
  node: Exclude<InterpolableNode, string>,
  values: Record<string, string | number>,
  subProps: NodeProps,
  parentPlugins: Plugins[] | undefined,
  deepTransformNode: (node: unknown, props: NodeProps) => unknown
): unknown => {
  const content: unknown = getInterpolableContent(node);
  // `md(file('./doc.md'))`, `md(t({…}))`: read the raw string first
  const template =
    typeof content === 'string'
      ? content
      : deepTransformNode(content, {
          ...subProps,
          children: content,
          plugins: parentPlugins?.filter(({ id }) =>
            RAW_CONTENT_PLUGIN_IDS.includes(id)
          ),
        });
  const interpolated = getInsertion(String(template ?? ''), values);
  const children = rebuildInterpolableContent(node, interpolated);

  return deepTransformNode(children, {
    ...subProps,
    plugins: parentPlugins,
    children,
  });
};
