import {
  hasV9ContentNodes,
  V9_NODE_TYPE_KEY,
  v9ToV10Content,
} from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';

/**
 * Dictionaries of a built JSON file. The editor tools follow their own
 * version, not the one of the project: contents built by Intlayer v9
 * (`{ nodeType: 'translation', … }`) are converted to the `$` syntax.
 *
 * @throws {SyntaxError} When the file is not valid JSON.
 *
 * @example
 * parseBuiltDictionaries('[{ "key": "home", "content": { "title": { "nodeType": "translation", "translation": { "en": "Hi" } } } }]');
 * // [{ key: 'home', content: { title: { $t: { en: 'Hi' } } } }]
 */
export const parseBuiltDictionaries = (text: string): Dictionary[] => {
  const parsed: Dictionary | Dictionary[] = JSON.parse(text);
  // A merged dictionary file holds one dictionary
  const dictionaries = [parsed].flat();

  // Cheap test before walking the contents: v10 files do not hold the key
  if (!text.includes(`"${V9_NODE_TYPE_KEY}"`)) return dictionaries;

  return dictionaries.map((dictionary) =>
    hasV9ContentNodes(dictionary.content)
      ? {
          ...dictionary,
          // A node that cannot be converted is kept as written
          content: v9ToV10Content(dictionary.content, { onError: () => {} }),
        }
      : dictionary
  );
};
