import type { ContentNode, TypedNode } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';

export const getEmptyNode = (section: ContentNode): ContentNode => {
  if (typeof section === 'string') {
    return '';
  }
  if (typeof section === 'number') {
    return 0;
  }
  if (typeof section === 'boolean') {
    return true;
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
      nodeType === NodeTypes.INSERTION ||
      nodeType === NodeTypes.GENDER ||
      nodeType === NodeTypes.SELECT ||
      nodeType === NodeTypes.HTML
    ) {
      return getEmptyNode(content as ContentNode);
    }

    if (nodeType === NodeTypes.NESTED) {
      return 'dictionary-key';
    }

    if (nodeType === NodeTypes.FILE) {
      return 'file/path';
    }

    if (nodeType === NodeTypes.MARKDOWN) {
      return getEmptyNode(content as ContentNode);
    }

    return content;
  }

  if (!section || typeof section !== 'object') {
    return section;
  }

  if (Array.isArray(section)) {
    return (section as ContentNode[]).map(
      getEmptyNode
    ) as unknown as ContentNode;
  }

  const mappedSectionObject = Object.entries(section).map(([key, value]) => [
    key,
    getEmptyNode(value as ContentNode),
  ]);

  const mappedSectionArray = Object.fromEntries(mappedSectionObject);

  return mappedSectionArray;
};
