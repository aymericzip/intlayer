import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import * as NodeTypes from '@intlayer/types/nodeType';

type LastKeyType = string | number;

export const editDictionaryByKeyPath = (
  dictionaryContent: ContentNode,
  keyPath: KeyPath[],
  newValue: ContentNode
): ContentNode => {
  let currentValue: any = dictionaryContent;
  let parentValue: any = null;
  let lastKeys: LastKeyType[] = [];

  if (keyPath.length === 0) {
    return newValue;
  }

  try {
    for (let i = 0; i < keyPath.length; i++) {
      const keyObj = keyPath[i];
      parentValue = currentValue;

      if (
        keyObj?.type === NodeTypes.OBJECT ||
        keyObj?.type === NodeTypes.ARRAY
      ) {
        lastKeys = [keyObj.key];

        if (
          !currentValue[keyObj.key] ||
          typeof currentValue[keyObj.key] !== 'object'
        ) {
          currentValue[keyObj.key] = {};
        }
        currentValue = currentValue[keyObj.key];
      }

      if (
        keyObj?.type === NodeTypes.TRANSLATION ||
        keyObj?.type === NodeTypes.ENUMERATION ||
        keyObj?.type === NodeTypes.PLURAL ||
        keyObj?.type === NodeTypes.GENDER ||
        keyObj?.type === NodeTypes.SELECT
      ) {
        const nodeKey = NodeTypes.NODE_KEYS[keyObj.type];
        lastKeys = [nodeKey, keyObj.key];

        if (
          !currentValue[nodeKey] ||
          typeof currentValue[nodeKey] !== 'object'
        ) {
          currentValue[nodeKey] = {};
        }

        if (
          !currentValue[nodeKey][keyObj.key] ||
          typeof currentValue[nodeKey][keyObj.key] !== 'object'
        ) {
          currentValue[nodeKey][keyObj.key] = {};
        }
        currentValue = currentValue[nodeKey][keyObj.key];
      }

      if (
        keyObj?.type === NodeTypes.ENUMERATION ||
        keyObj?.type === NodeTypes.PLURAL ||
        keyObj?.type === NodeTypes.CONDITION
      ) {
        // Note: Logic above already handles Enumeration/Plural, ensure no duplication in your actual file
        // or keep the specific block if your logic differs.
        // The important part is below in the final update block.

        // Assuming this block runs for Condition/Gender/etc:

        if (
          keyObj.type !== NodeTypes.ENUMERATION &&
          keyObj.type !== NodeTypes.PLURAL
        ) {
          const nodeKey = NodeTypes.NODE_KEYS[keyObj.type];
          lastKeys = [nodeKey, keyObj.key];
          currentValue = currentValue[nodeKey][keyObj.key];
        }
      }

      if (
        keyObj?.type === NodeTypes.MARKDOWN ||
        keyObj?.type === NodeTypes.HTML ||
        keyObj?.type === NodeTypes.INSERTION
      ) {
        const nodeKey = NodeTypes.NODE_KEYS[keyObj.type];
        lastKeys = [nodeKey];

        if (currentValue[nodeKey] == null) {
          currentValue[nodeKey] = '';
        }
        currentValue = currentValue[nodeKey];
      }

      if (keyObj?.type === NodeTypes.FILE) {
        lastKeys = [NodeTypes.NODE_ATTRIBUTE_KEYS.content];
        currentValue = currentValue[NodeTypes.NODE_ATTRIBUTE_KEYS.content];
      }

      // Only update the value when processing the last key in the keyPath.

      const finalKey = lastKeys[lastKeys.length - 1];

      if (i === keyPath.length - 1 && parentValue && finalKey !== undefined) {
        let target = parentValue;

        // Drill down to the container holding the value to be changed
        for (const key of lastKeys.slice(0, -1)) {
          target = target[key];
        }

        if (typeof newValue === 'undefined') {
          // Use splice for arrays to re-index the list, use delete for objects

          if (Array.isArray(target)) {
            const index = Number(finalKey);

            if (!Number.isNaN(index) && index >= 0 && index < target.length) {
              target.splice(index, 1);
            }
          } else {
            delete target[finalKey];
          }
        } else {
          target[finalKey] = newValue;
        }
      }
    }

    return dictionaryContent;
  } catch (error) {
    console.error(
      'Cannot edit dictionary by key path',
      { dictionaryContent, keyPath, newValue },
      error
    );
    return dictionaryContent;
  }
};
