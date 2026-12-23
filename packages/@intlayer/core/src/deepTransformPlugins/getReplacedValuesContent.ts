import type { ContentNode, TypedNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  deepTransformNode,
  type NodeProps,
  type Plugins,
} from '../interpreter';

const replaceValuesPlugin = (value: string | number | boolean): Plugins => ({
  id: 'replace-values-plugin',
  canHandle: (node) =>
    typeof node === 'string' ||
    typeof node === 'number' ||
    typeof node === 'boolean',
  transform: () => value,
});

const skipTypedNodePlugin: Plugins = {
  id: 'skip-typed-node-plugin',
  canHandle: (node) => NodeTypes.isContentNode(node),
  transform: (node: TypedNode, props, deepTransformNode) => {
    const nodeType = NodeTypes.getContentNodeType(node)!;
    const result = structuredClone(
      NodeTypes.getNodeContent(node, nodeType) as any
    );

    // A primitive value or a wrapped node is transformed directly instead of
    // iterating over its properties, which would reach the node attributes
    if (
      typeof result !== 'object' ||
      result === null ||
      NodeTypes.isContentNode(result)
    ) {
      const transformedResult = deepTransformNode(result, {
        ...props,
        children: result,
        keyPath: [
          ...props.keyPath,
          { type: nodeType, key: nodeType } as KeyPath,
        ],
      });
      return NodeTypes.setNodeContent(node, nodeType, transformedResult);
    }

    // For objects and arrays, iterate over their properties
    for (const key in result) {
      const childProps = {
        ...props,
        children: result[key as unknown as keyof typeof result],
        keyPath: [...props.keyPath, { type: nodeType, key } as KeyPath],
      };
      result[key as unknown as keyof typeof result] = deepTransformNode(
        result[key as unknown as keyof typeof result],
        childProps
      );
    }

    return NodeTypes.setNodeContent(node, nodeType, result);
  },
};

export const getReplacedValuesContent = (
  node: ContentNode,
  value: string | number | boolean,
  nodeProps: NodeProps
) => {
  const plugins: Plugins[] = [
    skipTypedNodePlugin,
    replaceValuesPlugin(value),
    ...(nodeProps.plugins ?? []),
  ];

  const JSONNode = JSON.parse(JSON.stringify(node));

  return deepTransformNode(JSONNode, {
    keepEscapedFields: true,
    ...nodeProps,
    plugins,
  });
};
