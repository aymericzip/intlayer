import type { DictionaryContent } from './EditorStateManager';

/**
 * Converts the dictionaries of an application still running v9 (`{ nodeType:
 * 'translation', … }`) to the `$` syntax, the only one the editor reads.
 *
 * The converter is loaded only for such an application: v10 dictionaries are
 * returned as is, synchronously.
 *
 * @param dictionaries - Dictionaries received from the application.
 */
export const toV10Dictionaries = (
  dictionaries: DictionaryContent
): DictionaryContent | Promise<DictionaryContent> => {
  if (!JSON.stringify(dictionaries)?.includes('"nodeType"')) {
    return dictionaries;
  }

  return import('@intlayer/core/messageFormat').then(
    ({ hasV9ContentNodes, v9ToV10Content }) =>
      Object.fromEntries(
        Object.entries(dictionaries).map(([localId, dictionary]) => [
          localId,
          hasV9ContentNodes(dictionary?.content)
            ? {
                ...dictionary,
                // A node that cannot be converted stays as written
                content: v9ToV10Content(dictionary.content, {
                  onError: console.warn,
                }),
              }
            : dictionary,
        ])
      ) as DictionaryContent
  );
};
