import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import * as NodeTypes from '@intlayer/types/nodeType';

/**
 * Resolves the node at `keyPath` and returns a deep copy of it.
 *
 * The walk is read-only, so only the resolved node is copied: copying the
 * whole dictionary up front made every lookup cost the full dictionary size.
 */
export const getContentNodeByKeyPath = (
  dictionaryContent: ContentNode,
  keyPath: KeyPath[],
  fallbackLocale?: LocalesValues
): ContentNode => {
  let currentValue: any = dictionaryContent;

  for (const keyObj of keyPath) {
    // Auto-resolve translation nodes when the key does not target translation
    while (
      NodeTypes.isNodeOfType(currentValue, NodeTypes.TRANSLATION) &&
      keyObj.type !== NodeTypes.TRANSLATION
    ) {
      const translations: any = NodeTypes.getNodeContent(
        currentValue,
        NodeTypes.TRANSLATION
      );
      if (!translations) break;
      currentValue =
        (fallbackLocale && translations[fallbackLocale]) ??
        Object.values(translations)[0];
    }

    if (keyObj.type === NodeTypes.OBJECT || keyObj.type === NodeTypes.ARRAY) {
      currentValue = currentValue?.[keyObj.key];
    }

    if (
      keyObj.type === NodeTypes.TRANSLATION ||
      keyObj.type === NodeTypes.CONDITION ||
      keyObj.type === NodeTypes.ENUMERATION ||
      keyObj.type === NodeTypes.PLURAL ||
      keyObj.type === NodeTypes.GENDER ||
      keyObj.type === NodeTypes.SELECT
    ) {
      currentValue =
        currentValue?.[NodeTypes.NODE_KEYS[keyObj.type]]?.[keyObj.key];
    }

    if (
      keyObj.type === NodeTypes.MARKDOWN ||
      keyObj.type === NodeTypes.HTML ||
      keyObj.type === NodeTypes.INSERTION ||
      keyObj.type === NodeTypes.FILE
    ) {
      currentValue = currentValue?.[NodeTypes.NODE_KEYS[keyObj.type]];
    }
  }

  return structuredClone(currentValue) as ContentNode;
};
