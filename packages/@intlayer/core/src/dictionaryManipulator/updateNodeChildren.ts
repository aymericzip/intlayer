import type { ContentNode, TypedNode } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';

export const updateNodeChildren = <
  T extends ContentNode,
  U extends ContentNode,
>(
  section: T,
  newChildren: U
): ContentNode => {
  if (typeof section === 'string') {
    return newChildren;
  }
  if (typeof section === 'number') {
    return newChildren;
  }
  if (typeof section === 'boolean') {
    return newChildren;
  }
  const nodeType = NodeTypes.getContentNodeType(section);

  if (nodeType !== undefined) {
    const typedNode = section as TypedNode;
    const content = NodeTypes.getNodeContent(typedNode, nodeType) as any;

    if (
      nodeType === NodeTypes.TRANSLATION ||
      nodeType === NodeTypes.ENUMERATION ||
      nodeType === NodeTypes.PLURAL ||
      nodeType === NodeTypes.CONDITION ||
      nodeType === NodeTypes.GENDER ||
      nodeType === NodeTypes.SELECT
    ) {
      const newContent = Object.entries(content).reduce(
        (acc, [key]) => {
          acc[key] = newChildren;
          return acc;
        },
        {} as Record<string, ContentNode>
      );

      return NodeTypes.setNodeContent(
        typedNode,
        nodeType,
        newContent
      ) as ContentNode;
    }

    if (nodeType === NodeTypes.NESTED) {
      return typedNode;
    }

    return NodeTypes.setNodeContent(
      typedNode,
      nodeType,
      newChildren
    ) as ContentNode;
  }

  if (!section || typeof section !== 'object') {
    return newChildren;
  }

  if (Array.isArray(section)) {
    return section.map(() => newChildren) as unknown as ContentNode;
  }

  return Object.entries(
    section as unknown as Record<string, ContentNode>
  ).reduce(
    (acc, [key]) => ({
      ...acc,
      [key]: newChildren,
    }),
    {} as Record<string, ContentNode>
  ) as unknown as ContentNode;
};
