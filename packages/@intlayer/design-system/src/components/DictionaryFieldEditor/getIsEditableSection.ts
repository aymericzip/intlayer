import {
  getNodeChildren,
  getNodeType,
} from '@intlayer/core/dictionaryManipulator';
import type { ContentNode } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';

export const getIsEditableSection = (section: ContentNode): boolean => {
  const children = getNodeChildren(section);
  const nodeType = getNodeType(section);

  if (
    children &&
    (nodeType === NodeTypes.REACT_NODE || nodeType === NodeTypes.FILE)
  ) {
    return true;
  }

  const childrenNodeType = NodeTypes.getContentNodeType(children);

  if (children && childrenNodeType !== undefined) {
    return getIsEditableSection(
      NodeTypes.getNodeContent(
        children as object,
        childrenNodeType
      ) as ContentNode
    );
  }

  return (
    typeof children === 'string' || // String
    typeof children === 'number' || // Number
    typeof children === 'boolean' || // Boolean
    typeof children === 'undefined' // Undefined like nested field
  );
};
