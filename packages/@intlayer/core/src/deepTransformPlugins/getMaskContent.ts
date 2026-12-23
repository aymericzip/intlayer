import type { Dictionary } from '@intlayer/types/dictionary';
import { getContentNodeType, getNodeContent } from '@intlayer/types/nodeType';
import { deepTransformNode, type Plugins } from '../interpreter';

const passTypedNodePlugin: Plugins = {
  id: 'pass-typed-node-plugin',
  canHandle: (node) => getContentNodeType(node) !== undefined,
  transform: (node, props, deepTransformNode) =>
    deepTransformNode(getNodeContent(node, getContentNodeType(node)!), props),
};

/** Replaces each text and number with `true`, building the mask of the content. */
export const buildMaskPlugin: Plugins = {
  id: 'build-mask-plugin',
  canHandle: (node) => typeof node === 'string' || typeof node === 'number',
  transform: () => true,
};

export const getMaskContent = (source: Dictionary): any => ({
  ...source,
  content: deepTransformNode(source.content, {
    dictionaryKey: source.key,
    keyPath: [],
    keepEscapedFields: true,
    plugins: [passTypedNodePlugin, buildMaskPlugin],
  }),
});
