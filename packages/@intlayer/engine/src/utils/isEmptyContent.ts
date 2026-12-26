import {
  getContentNodeType,
  getNodeContent,
  isContentNode,
} from '@intlayer/types/nodeType';

/**
 * Whether a content holds no message at all, missing translations included.
 * The attributes of a node (`$fields`) are not messages.
 */
export const isEmptyContent = (content: unknown): boolean => {
  if (typeof content !== 'object' || content === null) {
    return content === undefined || content === null;
  }

  return isContentNode(content)
    ? isEmptyContent(getNodeContent(content, getContentNodeType(content)!))
    : Object.values(content).every(isEmptyContent);
};
