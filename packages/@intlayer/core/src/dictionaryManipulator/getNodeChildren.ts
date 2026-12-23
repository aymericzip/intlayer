import type { ContentNode, TypedNode } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';

export const getNodeChildren = (section: ContentNode): ContentNode => {
  if (typeof section === 'string') {
    return section;
  }
  if (typeof section === 'number') {
    return section;
  }
  if (typeof section === 'boolean') {
    return section;
  }
  const nodeType = NodeTypes.getContentNodeType(section);

  if (nodeType !== undefined) {
    const typedNode = section as TypedNode;
    const content = NodeTypes.getNodeContent(typedNode, nodeType) as any;

    if (nodeType === NodeTypes.MARKDOWN || nodeType === NodeTypes.HTML) {
      return content as ContentNode;
    }

    if (
      nodeType === NodeTypes.TRANSLATION ||
      nodeType === NodeTypes.ENUMERATION ||
      nodeType === NodeTypes.PLURAL ||
      nodeType === NodeTypes.CONDITION ||
      nodeType === NodeTypes.INSERTION ||
      nodeType === NodeTypes.GENDER ||
      nodeType === NodeTypes.SELECT ||
      nodeType === NodeTypes.FILE
    ) {
      const firstKey = Object.keys(content)[0] as keyof typeof content;
      return content[firstKey] as ContentNode;
    }

    if (nodeType === NodeTypes.NESTED) {
      return undefined;
    }

    return content;
  }

  if (!section || typeof section !== 'object') {
    return section;
  }

  if (Array.isArray(section)) {
    return (section as ContentNode[])[0];
  }

  return section;
};
