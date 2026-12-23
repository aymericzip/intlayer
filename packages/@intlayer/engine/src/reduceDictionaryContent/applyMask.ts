import type { Dictionary } from '@intlayer/types/dictionary';
import { isContentNode } from '@intlayer/types/nodeType';

export const applyMask = (full: Dictionary, mask: any): Dictionary => {
  // the mask "true" → we don't filter
  if (mask === true) {
    return full;
  }

  // arrays
  if (Array.isArray(mask) && Array.isArray(full)) {
    return mask.map((m, i) => applyMask(full[i], m)) as any;
  }

  // A content node is kept whole
  if (isContentNode(full)) return full;

  // generic object
  if (mask && typeof mask === 'object' && full && typeof full === 'object') {
    const out: any = {};
    const maskEntries = Object.entries(mask);
    const allChildrenAreArrays = maskEntries.every(([, value]) =>
      Array.isArray(value)
    );

    for (const [k, m] of maskEntries) {
      const fullValue = (full as any)[k];

      // If this child is an array, decide preservation rules.
      // - Preserve when all children at this level are arrays in the mask
      // - Also preserve when the array is an array of translation nodes
      if (Array.isArray(m) && Array.isArray(fullValue)) {
        const isArrayOfTranslationNodes = fullValue.every((item: unknown) =>
          isContentNode(item)
        );

        if (!allChildrenAreArrays && !isArrayOfTranslationNodes) {
          continue; // skip incidental arrays when mixed with non-arrays
        }
      }

      out[k] = applyMask(fullValue, m);
    }
    return out;
  }

  // unexpected case: we return the original value
  return full;
};
