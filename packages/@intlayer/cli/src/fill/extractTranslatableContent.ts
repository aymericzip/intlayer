import { replaceSecrets } from '@intlayer/engine/utils';
import {
  FILE,
  getNodeKey,
  isNodeAttributeKey,
  NESTED,
} from '@intlayer/types/nodeType';

export type ExtractedContentProps = {
  index: number;
  path: (string | number)[];
  value: string;
  replacement?: Record<string, string>;
};

export type ExtractedContentResult = {
  extractedContent: ExtractedContentProps[];
  translatableDictionary: Record<number, string>;
};

/** Keys of the nodes holding a reference: a dictionary key, a file path. */
const REFERENCE_NODE_KEYS: ReadonlySet<string> = new Set([
  getNodeKey(NESTED),
  getNodeKey(FILE),
]);

/**
 * Whether the value of a key is read by the code, not by the visitor: the
 * variable name of a plural (`$variable`), the target of a `$nest`…
 */
const isTechnicalKey = (key: string): boolean =>
  isNodeAttributeKey(key) || REFERENCE_NODE_KEYS.has(key);

export const extractTranslatableContent = (
  content: any,
  currentPath: (string | number)[] = [],
  state = {
    currentIndex: 1,
    extractedContent: [] as ExtractedContentProps[],
    translatableDictionary: {} as Record<number, string>,
  }
): ExtractedContentResult => {
  if (typeof content === 'string') {
    const regex = /[{]+.*?[}]+/g;
    const replacement: Record<string, string> = {};
    let varIndex = 1;

    const toPlaceholder = (originalText: string): string => {
      const placeholder = `<${varIndex}>`;
      replacement[placeholder] = originalText;
      varIndex++;
      return placeholder;
    };

    // Secrets become placeholders too: they never reach the AI and are
    // restored verbatim in the translation
    const { text: modifiedContent } = replaceSecrets(
      content.replace(regex, toPlaceholder),
      toPlaceholder
    );

    // Only extract strings that contain at least one letter or number outside of placeholders.
    // This avoids extracting strings that are only spaces, special characters, or just variables.
    const contentWithoutPlaceholders = modifiedContent.replace(/<\d+>/g, '');
    if (/[\p{L}\p{N}]/u.test(contentWithoutPlaceholders)) {
      state.extractedContent.push({
        index: state.currentIndex,
        path: currentPath,
        value: modifiedContent,
        replacement:
          Object.keys(replacement).length > 0 ? replacement : undefined,
      });
      state.translatableDictionary[state.currentIndex] = modifiedContent;
      state.currentIndex++;
    }
  } else if (Array.isArray(content)) {
    content.forEach((item, index) => {
      extractTranslatableContent(item, [...currentPath, index], state);
    });
  } else if (typeof content === 'object' && content !== null) {
    for (const key in content) {
      if (Object.hasOwn(content, key) && !isTechnicalKey(key)) {
        extractTranslatableContent(content[key], [...currentPath, key], state);
      }
    }
  }

  return {
    extractedContent: state.extractedContent,
    translatableDictionary: state.translatableDictionary,
  };
};

export const reinsertTranslatedContent = (
  baseContent: any,
  extractedContentProps: ExtractedContentProps[],
  translatedDictionary: Record<number, string>
): any => {
  const result = structuredClone(baseContent);

  for (const { index, path, replacement } of extractedContentProps) {
    let translatedValue = translatedDictionary[index];

    if (translatedValue !== undefined) {
      if (replacement) {
        for (const [placeholder, originalVar] of Object.entries(replacement)) {
          // Function replacer: `$&`-like patterns in the original are kept
          translatedValue = translatedValue.replace(
            placeholder,
            () => originalVar
          );
        }
      }

      const lastKey = path[path.length - 1];

      // Root content: it is the translated text itself
      if (lastKey === undefined) return translatedValue;

      let current = result;
      for (const key of path.slice(0, -1)) {
        current = current[key];
      }
      current[lastKey] = translatedValue;
    }
  }

  return result;
};
