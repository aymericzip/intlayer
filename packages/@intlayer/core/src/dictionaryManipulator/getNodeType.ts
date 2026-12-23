import type { ContentNode } from '@intlayer/types/dictionary';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';
import { isValidElement } from '../utils/isValidReactElement';

/**
 * Type of a content value: its content node type, else the kind of plain
 * value it is (`text`, `array`, `object`…).
 */
export const getNodeType = (content: ContentNode): NodeType => {
  if (typeof content === 'string') {
    return NodeTypes.TEXT;
  }

  const contentNodeType = NodeTypes.getContentNodeType(content);

  if (contentNodeType !== undefined) {
    return contentNodeType;
  }

  if (Array.isArray(content)) {
    return NodeTypes.ARRAY;
  }

  if (isValidElement(content)) {
    return NodeTypes.REACT_NODE;
  }

  if (typeof content === 'number') {
    return NodeTypes.NUMBER;
  }

  if (typeof content === 'boolean') {
    return NodeTypes.BOOLEAN;
  }

  if (content && typeof content === 'object') {
    return NodeTypes.OBJECT;
  }

  if (content === null) {
    return NodeTypes.NULL;
  }

  return NodeTypes.UNKNOWN;
};
