import { getTypedContent } from '@components/DictionaryFieldEditor/ContentGrid/flattenContentRows';
import { getCellPreview } from '@components/DictionaryFieldEditor/ContentGrid/gridRows';
import { getNodeType } from '@intlayer/core/dictionaryManipulator';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { NodeType } from '@intlayer/types/nodeType';
import * as NodeTypes from '@intlayer/types/nodeType';

/** Nodes around a single value, which reads the same without them. */
const TRANSPARENT_NODE_TYPES: NodeType[] = [
  NodeTypes.MARKDOWN,
  NodeTypes.HTML,
  NodeTypes.INSERTION,
];

/**
 * One line of text standing for a field in the given locale. Empty when the
 * field holds several values: objects, arrays, plurals…
 */
export const getNodePreview = (node: ContentNode, locale: string): string => {
  const nodeType = getNodeType(node);

  if (nodeType === NodeTypes.TRANSLATION) {
    const translations = getTypedContent(node) as unknown as
      | Record<string, ContentNode>
      | undefined;

    return getNodePreview(translations?.[locale], locale);
  }

  if (TRANSPARENT_NODE_TYPES.includes(nodeType)) {
    return getNodePreview(getTypedContent(node), locale);
  }

  return getCellPreview(node);
};
